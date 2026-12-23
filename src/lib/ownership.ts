import { prisma } from "@/lib/prisma";

// Ids arrive from the browser, so every one is checked against the signed-in school.
function assertFound(count: number, expected = 1) {
  if (count !== expected) throw new Error("Record not found for this school.");
}

export async function assertStudent(schoolId: string, id: string) {
  assertFound(await prisma.student.count({ where: { id, schoolId } }));
}

export async function assertSection(schoolId: string, id: string) {
  assertFound(await prisma.section.count({ where: { id, class: { schoolId } } }));
}

export async function assertSubjects(schoolId: string, ids: string[]) {
  const unique = [...new Set(ids)];
  assertFound(await prisma.subject.count({ where: { id: { in: unique }, schoolId } }), unique.length);
}

export async function assertBook(schoolId: string, id: string) {
  assertFound(await prisma.book.count({ where: { id, schoolId } }));
}

export async function assertRoute(schoolId: string, id: string) {
  assertFound(await prisma.transportRoute.count({ where: { id, schoolId } }));
}

export async function assertEnquiry(schoolId: string, id: string) {
  assertFound(await prisma.enquiry.count({ where: { id, schoolId } }));
}

export async function assertExamTerm(schoolId: string, id: string) {
  assertFound(await prisma.examTerm.count({ where: { id, schoolId } }));
}
