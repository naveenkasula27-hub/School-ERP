import { excelSerialToDate, type SheetRows } from "@/lib/xlsx-read";
import { normalizePhone } from "@/lib/phone";

export type ImportField =
  | "firstName"
  | "lastName"
  | "admissionNumber"
  | "className"
  | "sectionName"
  | "rollNumber"
  | "dob"
  | "gender"
  | "guardianName"
  | "guardianPhone"
  | "guardianEmail"
  | "address";

// Header names schools actually use, so a file rarely needs editing before import.
const HEADER_ALIASES: Record<ImportField, string[]> = {
  firstName: ["first name", "firstname", "student name", "name", "student"],
  lastName: ["last name", "lastname", "surname"],
  admissionNumber: ["admission number", "admission no", "admissionno", "adm no", "admission"],
  className: ["class", "class name", "standard", "std", "grade"],
  sectionName: ["section", "sec", "division", "div"],
  rollNumber: ["roll number", "roll no", "rollno", "roll"],
  dob: ["dob", "date of birth", "birth date", "birthdate"],
  gender: ["gender", "sex"],
  guardianName: ["guardian name", "parent name", "father name", "father's name", "guardian", "parent"],
  guardianPhone: ["guardian phone", "parent phone", "phone", "mobile", "contact", "whatsapp", "phone number", "mobile number"],
  guardianEmail: ["guardian email", "parent email", "email"],
  address: ["address", "residential address"],
};

export type ParsedStudent = {
  rowNumber: number;
  firstName: string;
  lastName: string | null;
  admissionNumber: string | null;
  className: string | null;
  sectionName: string | null;
  rollNumber: number | null;
  dob: Date | null;
  gender: string | null;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string | null;
  address: string | null;
};

export type RowError = { rowNumber: number; problem: string };

export type ParseResult = {
  students: ParsedStudent[];
  errors: RowError[];
  mappedColumns: Partial<Record<ImportField, string>>;
  unmatchedHeaders: string[];
};

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[_\-.]/g, " ").replace(/\s+/g, " ").trim();
}

function mapHeaders(headerRow: string[]): {
  map: Partial<Record<ImportField, number>>;
  mappedColumns: Partial<Record<ImportField, string>>;
  unmatched: string[];
} {
  const map: Partial<Record<ImportField, number>> = {};
  const mappedColumns: Partial<Record<ImportField, string>> = {};
  const unmatched: string[] = [];

  headerRow.forEach((raw, index) => {
    const header = normalizeHeader(raw);
    if (!header) return;

    const field = (Object.keys(HEADER_ALIASES) as ImportField[]).find(
      (f) => map[f] === undefined && HEADER_ALIASES[f].includes(header),
    );
    if (field) {
      map[field] = index;
      mappedColumns[field] = raw;
    } else unmatched.push(raw);
  });

  return { map, mappedColumns, unmatched };
}

function parseDate(value: string): Date | null {
  if (!value) return null;

  // Excel gives dates as a day count when the cell is formatted as a date.
  if (/^\d+(\.\d+)?$/.test(value)) return excelSerialToDate(parseFloat(value));

  // An ISO date is unambiguous.
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (iso) {
    const d = new Date(Date.UTC(+iso[1], +iso[2] - 1, +iso[3]));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  // Indian school files are day-first: 05/04/2015 is 5 April.
  const dmy = /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})$/.exec(value);
  if (dmy) {
    const day = +dmy[1];
    const month = +dmy[2];
    let year = +dmy[3];
    if (year < 100) year += year > 50 ? 1900 : 2000;
    if (day > 31 || month > 12) return null;
    const d = new Date(Date.UTC(year, month - 1, day));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  return null;
}

function parseGender(value: string): string | null {
  const v = value.toLowerCase();
  if (["m", "male", "boy"].includes(v)) return "Male";
  if (["f", "female", "girl"].includes(v)) return "Female";
  return value || null;
}

/** Turns sheet rows into students, with a problem listed for every row that cannot be imported. */
export function parseStudentRows(rows: SheetRows): ParseResult {
  const errors: RowError[] = [];
  const students: ParsedStudent[] = [];

  const headerIndex = rows.findIndex((r) => r.some((c) => c.trim() !== ""));
  if (headerIndex === -1) {
    return {
      students: [],
      errors: [{ rowNumber: 0, problem: "The file is empty." }],
      mappedColumns: {},
      unmatchedHeaders: [],
    };
  }

  const { map, mappedColumns, unmatched } = mapHeaders(rows[headerIndex]);

  const missing: string[] = [];
  if (map.firstName === undefined) missing.push("a name column");
  if (map.guardianPhone === undefined) missing.push("a parent phone column");
  if (missing.length > 0) {
    return {
      students: [],
      errors: [
        {
          rowNumber: headerIndex + 1,
          problem: `The first row must name the columns. Could not find ${missing.join(" or ")}.`,
        },
      ],
      mappedColumns,
      unmatchedHeaders: unmatched,
    };
  }

  const cell = (row: string[], field: ImportField): string => {
    const i = map[field];
    return i === undefined ? "" : (row[i] ?? "").trim();
  };

  const seenAdmission = new Map<string, number>();

  for (let r = headerIndex + 1; r < rows.length; r++) {
    const row = rows[r];
    const rowNumber = r + 1; // as the school sees it in Excel
    if (!row.some((c) => c.trim() !== "")) continue;

    let firstName = cell(row, "firstName");
    let lastName = cell(row, "lastName") || null;

    // A single "Student Name" column holds the whole name.
    if (map.lastName === undefined && firstName.includes(" ")) {
      const parts = firstName.split(/\s+/);
      firstName = parts.shift()!;
      lastName = parts.join(" ") || null;
    }

    const rawPhone = cell(row, "guardianPhone");
    const guardianPhone = normalizePhone(rawPhone);
    const guardianName = cell(row, "guardianName") || (lastName ? `${lastName} family` : "Parent");

    if (!firstName) {
      errors.push({ rowNumber, problem: "No student name." });
      continue;
    }
    if (!rawPhone) {
      errors.push({ rowNumber, problem: `No parent phone number for ${firstName}.` });
      continue;
    }
    if (guardianPhone.length < 10 || guardianPhone.length > 15) {
      errors.push({
        rowNumber,
        problem: `Parent phone "${rawPhone}" for ${firstName} does not look like a phone number.`,
      });
      continue;
    }

    const admissionNumber = cell(row, "admissionNumber") || null;
    if (admissionNumber) {
      const seenAt = seenAdmission.get(admissionNumber);
      if (seenAt) {
        errors.push({
          rowNumber,
          problem: `Admission number ${admissionNumber} is already used on row ${seenAt}.`,
        });
        continue;
      }
      seenAdmission.set(admissionNumber, rowNumber);
    }

    const rawDob = cell(row, "dob");
    const dob = parseDate(rawDob);
    if (rawDob && !dob) {
      errors.push({
        rowNumber,
        problem: `Date of birth "${rawDob}" for ${firstName} is not a date we can read. Use DD/MM/YYYY.`,
      });
      continue;
    }

    const rawRoll = cell(row, "rollNumber");
    const rollNumber = rawRoll && /^\d+$/.test(rawRoll) ? parseInt(rawRoll, 10) : null;

    students.push({
      rowNumber,
      firstName,
      lastName,
      admissionNumber,
      className: cell(row, "className") || null,
      sectionName: cell(row, "sectionName") || null,
      rollNumber,
      dob,
      gender: parseGender(cell(row, "gender")),
      guardianName,
      guardianPhone,
      guardianEmail: cell(row, "guardianEmail") || null,
      address: cell(row, "address") || null,
    });
  }

  return { students, errors, mappedColumns, unmatchedHeaders: unmatched };
}
