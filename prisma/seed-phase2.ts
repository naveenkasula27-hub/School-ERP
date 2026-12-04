import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const school = await prisma.school.findFirstOrThrow();

  const subjectNames = ["Mathematics", "English", "Science", "Social Studies", "Telugu"];
  const subjects = [];
  for (const name of subjectNames) {
    const existing = await prisma.subject.findFirst({ where: { schoolId: school.id, name } });
    const subject = existing ?? (await prisma.subject.create({ data: { name, schoolId: school.id } }));
    subjects.push(subject);
  }

  const section = await prisma.section.findFirstOrThrow({
    where: { class: { schoolId: school.id, name: "Class 6" }, name: "A" },
  });

  const timetablePlan: Array<[string, number, string, string]> = [
    ["MON", 1, "Mathematics", "Mrs. Lakshmi"],
    ["MON", 2, "English", "Mr. Suresh"],
    ["TUE", 1, "Science", "Mrs. Priya"],
    ["TUE", 2, "Telugu", "Mr. Ravi"],
    ["WED", 1, "Social Studies", "Mrs. Anitha"],
    ["WED", 2, "Mathematics", "Mrs. Lakshmi"],
    ["THU", 1, "English", "Mr. Suresh"],
    ["FRI", 1, "Science", "Mrs. Priya"],
  ];

  for (const [day, period, subjectName, teacherName] of timetablePlan) {
    const subject = subjects.find((s) => s.name === subjectName)!;
    await prisma.timetableEntry.upsert({
      where: {
        sectionId_day_period: {
          sectionId: section.id,
          day: day as "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT",
          period,
        },
      },
      update: {},
      create: {
        sectionId: section.id,
        day: day as "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT",
        period,
        subjectId: subject.id,
        teacherName,
      },
    });
  }

  await prisma.homework.create({
    data: {
      sectionId: section.id,
      subjectId: subjects.find((s) => s.name === "Mathematics")!.id,
      title: "Chapter 4 — Fractions, Exercise 4.2",
      description: "Complete all odd-numbered questions.",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
  });

  const route1 = await prisma.transportRoute.upsert({
    where: { schoolId_name: { schoolId: school.id, name: "Route 1 - Kukatpally" } },
    update: {},
    create: {
      schoolId: school.id,
      name: "Route 1 - Kukatpally",
      vehicleNumber: "TS09 EA 1234",
      driverName: "Ramesh",
      driverPhone: "+919876543210",
      feeAmount: 2500,
    },
  });

  const route2 = await prisma.transportRoute.upsert({
    where: { schoolId_name: { schoolId: school.id, name: "Route 2 - Madhapur" } },
    update: {},
    create: {
      schoolId: school.id,
      name: "Route 2 - Madhapur",
      vehicleNumber: "TS09 EB 5678",
      driverName: "Srinivas",
      driverPhone: "+919876543211",
      feeAmount: 3000,
    },
  });

  const studentsToAssign = await prisma.student.findMany({
    where: { schoolId: school.id },
    take: 6,
  });
  for (let i = 0; i < studentsToAssign.length; i++) {
    await prisma.student.update({
      where: { id: studentsToAssign[i].id },
      data: { routeId: i % 2 === 0 ? route1.id : route2.id },
    });
  }

  await prisma.enquiry.createMany({
    data: [
      {
        schoolId: school.id,
        childName: "Aryan Patel",
        guardianName: "Rakesh Patel",
        phone: "+919876540001",
        interestedClass: "Class 6",
        source: "WEBSITE",
        status: "NEW",
      },
      {
        schoolId: school.id,
        childName: "Kavya Reddy",
        guardianName: "Sunitha Reddy",
        phone: "+919876540002",
        interestedClass: "Class 7",
        source: "WHATSAPP",
        status: "CONTACTED",
      },
      {
        schoolId: school.id,
        childName: "Rohan Singh",
        guardianName: "Vikram Singh",
        phone: "+919876540003",
        interestedClass: "Class 8",
        source: "WALK_IN",
        status: "VISIT_SCHEDULED",
      },
      {
        schoolId: school.id,
        childName: "Ira Shah",
        guardianName: "Nikhil Shah",
        phone: "+919876540004",
        interestedClass: "Class 6",
        source: "REFERRAL",
        status: "ADMITTED",
      },
    ],
  });

  console.log("Phase 2 demo data added.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
