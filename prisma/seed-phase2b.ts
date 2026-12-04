import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const school = await prisma.school.findFirstOrThrow();

  await prisma.school.update({
    where: { id: school.id },
    data: { udiseCode: "36010100123" },
  });

  const bookData = [
    { title: "NCERT Mathematics - Class 6", author: "NCERT", totalCopies: 10 },
    { title: "NCERT Science - Class 7", author: "NCERT", totalCopies: 8 },
    { title: "Wren & Martin English Grammar", author: "P.C. Wren", totalCopies: 5 },
    { title: "The Jungle Book", author: "Rudyard Kipling", totalCopies: 3 },
  ];

  const books = [];
  for (const b of bookData) {
    const existing = await prisma.book.findFirst({ where: { schoolId: school.id, title: b.title } });
    const book =
      existing ??
      (await prisma.book.create({
        data: { ...b, schoolId: school.id, availableCopies: b.totalCopies },
      }));
    books.push(book);
  }

  const students = await prisma.student.findMany({ where: { schoolId: school.id }, take: 3 });

  for (let i = 0; i < students.length; i++) {
    const book = books[i % books.length];
    const alreadyIssued = await prisma.bookIssue.findFirst({
      where: { bookId: book.id, studentId: students[i].id, returnedAt: null },
    });
    if (!alreadyIssued) {
      await prisma.bookIssue.create({
        data: {
          bookId: book.id,
          studentId: students[i].id,
          dueDate: new Date(Date.now() + (i === 0 ? -2 : 10) * 24 * 60 * 60 * 1000),
        },
      });
      await prisma.book.update({
        where: { id: book.id },
        data: { availableCopies: { decrement: 1 } },
      });
    }
  }

  console.log("Library + UDISE+ demo data added.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
