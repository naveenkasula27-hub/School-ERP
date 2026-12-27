import { requireSchoolId } from "@/lib/session";

const HEADERS = [
  "Admission Number",
  "First Name",
  "Last Name",
  "Class",
  "Section",
  "Roll Number",
  "DOB",
  "Gender",
  "Guardian Name",
  "Guardian Phone",
  "Guardian Email",
  "Address",
];

// Two filled rows, so the school can see the format rather than read about it.
const EXAMPLES = [
  ["", "Aarav", "Sharma", "6", "A", "1", "12/04/2015", "M", "Rajesh Sharma", "9876500001", "", "12 Gandhi Road"],
  ["", "Diya", "Reddy", "6", "A", "2", "03/09/2015", "F", "Lakshmi Reddy", "9876500002", "", ""],
];

function toCsv(rows: string[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => (/[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell))
        .join(","),
    )
    .join("\r\n");
}

export async function GET() {
  await requireSchoolId();

  // A byte-order mark keeps Excel from mangling non-English names on open.
  const csv = "\uFEFF" + toCsv([HEADERS, ...EXAMPLES]);

  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="student-import-template.csv"',
    },
  });
}
