import { inflateRawSync } from "node:zlib";

// A minimal reader for .xlsx files, enough to pull a sheet of rows out of one.
//
// An .xlsx is a ZIP of XML parts. Rather than depend on a ZIP library — the
// popular ones have had arbitrary-file-write flaws, which is exactly the wrong
// risk for a feature that takes uploads from schools — this reads the entries
// it needs straight out of the buffer and never writes anything to disk.

const MAX_ENTRY_BYTES = 64 * 1024 * 1024; // a student list is far smaller than this

type ZipEntry = { offset: number; method: number; compressedSize: number };

function findEndOfCentralDirectory(buf: Buffer): number {
  // The record is at the end, after a comment of up to 65535 bytes.
  const start = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= start; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) return i;
  }
  return -1;
}

function readCentralDirectory(buf: Buffer): Map<string, ZipEntry> {
  const entries = new Map<string, ZipEntry>();
  const eocd = findEndOfCentralDirectory(buf);
  if (eocd < 0) throw new Error("This file is not a valid .xlsx workbook.");

  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);

  for (let i = 0; i < count; i++) {
    if (p + 46 > buf.length || buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10);
    const compressedSize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOffset = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);

    entries.set(name, { offset: localOffset, method, compressedSize });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

function readEntry(buf: Buffer, entry: ZipEntry): string {
  const p = entry.offset;
  if (p + 30 > buf.length || buf.readUInt32LE(p) !== 0x04034b50) {
    throw new Error("This .xlsx workbook is damaged.");
  }
  const nameLen = buf.readUInt16LE(p + 26);
  const extraLen = buf.readUInt16LE(p + 28);
  const dataStart = p + 30 + nameLen + extraLen;

  if (entry.compressedSize > MAX_ENTRY_BYTES) {
    throw new Error("This workbook is too large to import.");
  }
  const data = buf.subarray(dataStart, dataStart + entry.compressedSize);

  if (entry.method === 0) return data.toString("utf8");
  if (entry.method === 8) {
    const out = inflateRawSync(data, { maxOutputLength: MAX_ENTRY_BYTES });
    return out.toString("utf8");
  }
  throw new Error("This workbook uses an unsupported compression format.");
}

function decodeXmlText(s: string): string {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

// All <t> text inside one element, joined — a string split across styled runs
// arrives as several <t> parts and must come back as one value.
function joinText(xml: string): string {
  const parts = xml.match(/<t[^>]*>([\s\S]*?)<\/t>/g) ?? [];
  return parts
    .map((p) => decodeXmlText(p.replace(/^<t[^>]*>/, "").replace(/<\/t>$/, "")))
    .join("");
}

function readSharedStrings(xml: string | null): string[] {
  if (!xml) return [];
  const items = xml.match(/<si>[\s\S]*?<\/si>/g) ?? [];
  return items.map(joinText);
}

// "C" -> 2, "AB" -> 27 (zero-based)
function columnIndex(ref: string): number {
  const letters = /^([A-Z]+)/.exec(ref)?.[1] ?? "A";
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

// Excel keeps dates as days since 1899-12-30. Only used for cells that are
// numbers in a column we expect to hold a date.
export function excelSerialToDate(serial: number): Date | null {
  if (!Number.isFinite(serial) || serial < 1 || serial > 2958465) return null;
  const ms = Math.round(serial * 86400000);
  return new Date(Date.UTC(1899, 11, 30) + ms);
}

export type SheetRows = string[][];

/** Reads the first worksheet of an .xlsx file into rows of plain strings. */
export function readXlsxRows(file: Buffer, maxRows = 5000): SheetRows {
  const entries = readCentralDirectory(file);

  const sharedEntry = entries.get("xl/sharedStrings.xml");
  const shared = readSharedStrings(sharedEntry ? readEntry(file, sharedEntry) : null);

  // The first sheet by file name. Workbooks written by Excel, Google Sheets and
  // LibreOffice all name it sheet1.xml; fall back to the lowest-numbered sheet.
  const sheetName =
    [...entries.keys()]
      .filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n))
      .sort((a, b) => {
        const na = parseInt(/(\d+)/.exec(a)![1], 10);
        const nb = parseInt(/(\d+)/.exec(b)![1], 10);
        return na - nb;
      })[0] ?? null;

  if (!sheetName) throw new Error("This workbook has no sheets.");
  const sheetXml = readEntry(file, entries.get(sheetName)!);

  const rows: SheetRows = [];
  const rowMatches = sheetXml.match(/<row[^>]*>[\s\S]*?<\/row>|<row[^>]*\/>/g) ?? [];

  for (const rowXml of rowMatches) {
    // Excel leaves out empty rows entirely. Keeping each row at the position its
    // r="n" gives means a problem is reported against the line the school sees in
    // their own file, not a line shifted up by every blank row above it.
    const rowNumber = parseInt(/<row[^>]*\br="(\d+)"/.exec(rowXml)?.[1] ?? "", 10);
    const target = Number.isInteger(rowNumber) && rowNumber > 0 ? rowNumber - 1 : rows.length;
    if (target >= maxRows) break;
    while (rows.length < target) rows.push([]);

    const cells: string[] = [];
    const cellMatches = rowXml.match(/<c[^>]*>[\s\S]*?<\/c>|<c[^>]*\/>/g) ?? [];

    for (const cellXml of cellMatches) {
      const ref = /r="([A-Z]+\d+)"/.exec(cellXml)?.[1];
      const type = /t="([^"]+)"/.exec(cellXml)?.[1];
      const index = ref ? columnIndex(ref) : cells.length;

      let value = "";
      if (type === "s") {
        const raw = /<v>([\s\S]*?)<\/v>/.exec(cellXml)?.[1];
        const i = raw ? parseInt(raw, 10) : NaN;
        value = Number.isInteger(i) ? (shared[i] ?? "") : "";
      } else if (type === "inlineStr") {
        value = joinText(cellXml);
      } else {
        const raw = /<v>([\s\S]*?)<\/v>/.exec(cellXml)?.[1];
        value = raw ? decodeXmlText(raw) : "";
      }

      while (cells.length < index) cells.push("");
      cells[index] = value.trim();
    }
    rows[target] = cells;
  }

  return rows;
}

/** Reads a CSV file into rows, handling quoted fields and embedded newlines. */
export function readCsvRows(text: string, maxRows = 5000): SheetRows {
  const rows: SheetRows = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  // A leading byte-order mark would otherwise become part of the first header.
  const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  const pushField = () => {
    row.push(field.trim());
    field = "";
  };
  // Blank lines are kept, so a reported row number matches the line the school
  // sees in their own file. parseStudentRows skips them.
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === ",") pushField();
    else if (ch === "\n") {
      pushRow();
      if (rows.length >= maxRows) return rows;
    } else if (ch !== "\r") field += ch;
  }
  if (field !== "" || row.length > 0) pushRow();

  return rows;
}
