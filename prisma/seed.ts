import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);

  const school = await prisma.school.create({
    data: {
      name: "Sunrise Public School",
      city: "Hyderabad",
      phone: "+91 9999999999",
    },
  });

  await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@sunrise.edu",
      passwordHash,
      role: "ADMIN",
      schoolId: school.id,
    },
  });

  const classNames = ["Class 6", "Class 7", "Class 8"];
  const classes = [];
  for (const name of classNames) {
    const cls = await prisma.class.create({
      data: { name, schoolId: school.id },
    });
    classes.push(cls);
  }

  const sections = [];
  for (const cls of classes) {
    for (const name of ["A", "B"]) {
      const section = await prisma.section.create({
        data: { name, classId: cls.id },
      });
      sections.push({ section, cls });
    }
  }

  const tuitionHead = await prisma.feeHead.create({
    data: { name: "Tuition Fee", schoolId: school.id },
  });
  const transportHead = await prisma.feeHead.create({
    data: { name: "Transport Fee", schoolId: school.id },
  });

  for (const cls of classes) {
    await prisma.feeStructure.create({
      data: {
        classId: cls.id,
        feeHeadId: tuitionHead.id,
        amount: 12000,
        term: "Term 1 2026-27",
        dueDate: new Date("2026-07-10"),
      },
    });
    await prisma.feeStructure.create({
      data: {
        classId: cls.id,
        feeHeadId: transportHead.id,
        amount: 3000,
        term: "Term 1 2026-27",
        dueDate: new Date("2026-07-10"),
      },
    });
  }

  const firstNames = [
    "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh",
    "Ishaan", "Ananya", "Diya", "Priya", "Sneha", "Kavya", "Meera",
  ];
  const guardianLast = ["Reddy", "Rao", "Kumar", "Sharma", "Naidu", "Verma"];

  // Rough age-by-class, for a plausible date of birth (academic year starts June).
  const classBaseAge: Record<string, number> = { "Class 6": 11, "Class 7": 12, "Class 8": 13 };

  let admissionCounter = 1001;
  for (const { section, cls } of sections) {
    for (let i = 0; i < 6; i++) {
      const firstName = firstNames[(admissionCounter + i) % firstNames.length];
      const lastName = guardianLast[(admissionCounter + i) % guardianLast.length];
      const gender = (admissionCounter + i) % 2 === 0 ? "Male" : "Female";
      const age = classBaseAge[cls.name] ?? 12;
      const birthYear = 2026 - age;
      const birthMonth = ((admissionCounter + i) % 12) + 1;
      const birthDay = ((admissionCounter + i * 3) % 28) + 1;
      const student = await prisma.student.create({
        data: {
          admissionNumber: `SPS${admissionCounter}`,
          rollNumber: i + 1,
          firstName,
          lastName,
          gender,
          dob: new Date(Date.UTC(birthYear, birthMonth - 1, birthDay)),
          guardianName: `${lastName} Family`,
          guardianPhone: `+9198765${(10000 + admissionCounter).toString().slice(-5)}`,
          schoolId: school.id,
          sectionId: section.id,
        },
      });
      admissionCounter++;

      // Give about 70% of students a payment already recorded
      if (Math.random() < 0.7) {
        await prisma.feePayment.create({
          data: {
            studentId: student.id,
            amount: 12000,
            mode: "UPI",
            term: "Term 1 2026-27",
            feeHeadName: "Tuition Fee",
            receiptNo: `RCPT-${student.admissionNumber}`,
          },
        });
      }
    }
  }

  console.log("Seed complete.");
  console.log("Login: admin@sunrise.edu / admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
