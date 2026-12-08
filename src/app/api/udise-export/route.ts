import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { NextResponse } from "next/server";

function csvEscape(value: string | number | null | undefined) {
  const s = value === null || value === undefined ? "" : String(value);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET() {
  const session = await auth();
  const schoolId = session?.user?.schoolId;
  if (!schoolId || session.user.role === "PARENT") {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const students = await prisma.student.findMany({
    where: { schoolId },
    include: { section: { include: { class: true } } },
    orderBy: { admissionNumber: "asc" },
  });

  const headers = [
    "Admission_No",
    "Student_Name",
    "Gender",
    "Date_of_Birth",
    "Class",
    "Section",
    "Guardian_Name",
    "Guardian_Mobile",
    "Address",
    "Admission_Date",
    "Status",
  ];

  const rows = students.map((s) =>
    [
      s.admissionNumber,
      `${s.firstName} ${s.lastName ?? ""}`.trim(),
      s.gender ?? "",
      s.dob ? s.dob.toISOString().slice(0, 10) : "",
      s.section?.class.name ?? "",
      s.section?.name ?? "",
      s.guardianName,
      s.guardianPhone,
      s.address ?? "",
      s.admissionDate.toISOString().slice(0, 10),
      s.status,
    ]
      .map(csvEscape)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="udise-student-export.csv"`,
    },
  });
}
