"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { readCsvRows, readXlsxRows, type SheetRows } from "@/lib/xlsx-read";
import { parseStudentRows, type RowError } from "@/lib/student-import";
import { nextAdmissionNumber } from "@/lib/admission-number";
import { revalidatePath } from "next/cache";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export type ImportState = {
  status: "idle" | "done" | "error";
  message?: string;
  imported?: number;
  skippedExisting?: number;
  createdGroups?: string[];
  errors?: RowError[];
  blocked?: boolean; // rows had problems and nothing was imported
};

export async function importStudents(
  _prev: ImportState,
  formData: FormData,
): Promise<ImportState> {
  const schoolId = await requireSchoolId();

  const file = formData.get("file");
  const skipBadRows = formData.get("skipBadRows") === "on";

  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Choose a file to import." };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { status: "error", message: "That file is larger than 10 MB." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const isCsv = file.name.toLowerCase().endsWith(".csv");

  let rows: SheetRows;
  try {
    rows = isCsv ? readCsvRows(buffer.toString("utf8")) : readXlsxRows(buffer);
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "That file could not be read.",
    };
  }

  const parsed = parseStudentRows(rows);

  if (parsed.errors.length > 0 && !skipBadRows) {
    return {
      status: "error",
      blocked: true,
      message: `${parsed.errors.length} row${parsed.errors.length === 1 ? "" : "s"} need fixing. Nothing was imported.`,
      errors: parsed.errors.slice(0, 50),
    };
  }
  if (parsed.students.length === 0) {
    return {
      status: "error",
      message: "No students could be read from that file.",
      errors: parsed.errors.slice(0, 50),
    };
  }

  const school = await prisma.school.findUniqueOrThrow({
    where: { id: schoolId },
    select: { name: true },
  });

  // Classes and sections named in the file, created if the school has not added
  // them yet, so a first import does not need the structure set up by hand.
  const createdGroups: string[] = [];
  const classes = await prisma.class.findMany({
    where: { schoolId },
    include: { sections: true },
  });
  const classByName = new Map(classes.map((c) => [c.name.toLowerCase(), c]));
  const sectionIdByKey = new Map<string, string>();
  for (const c of classes) {
    for (const s of c.sections) {
      sectionIdByKey.set(`${c.name.toLowerCase()}|${s.name.toLowerCase()}`, s.id);
    }
  }

  for (const student of parsed.students) {
    if (!student.className) continue;
    const className = student.className;
    const key = className.toLowerCase();

    let cls = classByName.get(key);
    if (!cls) {
      const created = await prisma.class.create({
        data: { name: className, schoolId },
        include: { sections: true },
      });
      classByName.set(key, created);
      createdGroups.push(`Class ${className}`);
      cls = created;
    }

    const sectionName = student.sectionName;
    if (!sectionName) continue;
    const sectionKey = `${key}|${sectionName.toLowerCase()}`;
    if (!sectionIdByKey.has(sectionKey)) {
      const section = await prisma.section.create({
        data: { name: sectionName, classId: cls.id },
      });
      sectionIdByKey.set(sectionKey, section.id);
      createdGroups.push(`Section ${className}-${sectionName}`);
    }
  }

  // Admission numbers already taken, so a re-upload of the same file adds
  // nobody twice and numbering never collides.
  const existing = await prisma.student.findMany({
    where: { schoolId },
    select: { admissionNumber: true },
  });
  const takenNumbers = new Set(existing.map((s) => s.admissionNumber));
  const allNumbers = existing.map((s) => s.admissionNumber);

  let imported = 0;
  let skippedExisting = 0;
  const errors: RowError[] = skipBadRows ? [...parsed.errors] : [];

  for (const student of parsed.students) {
    let admissionNumber = student.admissionNumber;

    if (admissionNumber && takenNumbers.has(admissionNumber)) {
      skippedExisting++;
      continue;
    }
    if (!admissionNumber) {
      admissionNumber = nextAdmissionNumber(school.name, allNumbers);
    }

    const sectionId = student.className
      ? (sectionIdByKey.get(
          `${student.className.toLowerCase()}|${(student.sectionName ?? "").toLowerCase()}`,
        ) ?? null)
      : null;

    try {
      await prisma.student.create({
        data: {
          admissionNumber,
          firstName: student.firstName,
          lastName: student.lastName,
          dob: student.dob,
          gender: student.gender,
          guardianName: student.guardianName,
          guardianPhone: student.guardianPhone,
          guardianEmail: student.guardianEmail,
          address: student.address,
          rollNumber: student.rollNumber,
          sectionId,
          schoolId,
        },
      });
      takenNumbers.add(admissionNumber);
      allNumbers.push(admissionNumber);
      imported++;
    } catch {
      errors.push({
        rowNumber: student.rowNumber,
        problem: `${student.firstName} could not be saved.`,
      });
    }
  }

  revalidatePath("/dashboard/students");

  return {
    status: "done",
    imported,
    skippedExisting,
    createdGroups,
    errors: errors.slice(0, 50),
    message: `${imported} student${imported === 1 ? "" : "s"} imported.`,
  };
}
