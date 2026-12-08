"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { assertBook, assertStudent } from "@/lib/ownership";
import { revalidatePath } from "next/cache";

export async function addBook(formData: FormData) {
  const schoolId = await requireSchoolId();

  const totalCopies = parseInt((formData.get("totalCopies") as string) || "1", 10);

  await prisma.book.create({
    data: {
      schoolId,
      title: formData.get("title") as string,
      author: (formData.get("author") as string) || null,
      isbn: (formData.get("isbn") as string) || null,
      totalCopies,
      availableCopies: totalCopies,
    },
  });

  revalidatePath("/dashboard/library");
}

export async function issueBook(formData: FormData) {
  const schoolId = await requireSchoolId();

  const bookId = formData.get("bookId") as string;
  const studentId = formData.get("studentId") as string;

  await assertBook(schoolId, bookId);
  await assertStudent(schoolId, studentId);

  const book = await prisma.book.findUniqueOrThrow({ where: { id: bookId } });
  if (book.availableCopies < 1) {
    throw new Error("No copies available to issue.");
  }

  const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  await prisma.$transaction([
    prisma.bookIssue.create({
      data: { bookId, studentId, dueDate },
    }),
    prisma.book.update({
      where: { id: bookId },
      data: { availableCopies: { decrement: 1 } },
    }),
  ]);

  revalidatePath("/dashboard/library");
}

export async function returnBook(formData: FormData) {
  const schoolId = await requireSchoolId();

  const issueId = formData.get("issueId") as string;
  const issue = await prisma.bookIssue.findFirstOrThrow({
    where: { id: issueId, returnedAt: null, book: { schoolId } },
  });

  await prisma.$transaction([
    prisma.bookIssue.update({
      where: { id: issueId },
      data: { returnedAt: new Date() },
    }),
    prisma.book.update({
      where: { id: issue.bookId },
      data: { availableCopies: { increment: 1 } },
    }),
  ]);

  revalidatePath("/dashboard/library");
}
