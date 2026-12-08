"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function issueCertificate(formData: FormData) {
  const schoolId = await requireSchoolId();

  const studentId = formData.get("studentId") as string;
  const type = formData.get("type") as string;

  const student = await prisma.student.findFirstOrThrow({ where: { id: studentId, schoolId } });
  const school = await prisma.school.findUniqueOrThrow({ where: { id: schoolId } });

  const templates: Record<string, string> = {
    BONAFIDE: `This is to certify that ${student.firstName} ${student.lastName ?? ""} (Admission No. ${student.admissionNumber}) is a bonafide student of ${school.name}.`,
    TRANSFER: `This is to certify that ${student.firstName} ${student.lastName ?? ""} (Admission No. ${student.admissionNumber}) was a student of ${school.name} and is being issued a Transfer Certificate.`,
    CHARACTER: `This is to certify that ${student.firstName} ${student.lastName ?? ""} (Admission No. ${student.admissionNumber}) bore a good moral character during their time at ${school.name}.`,
  };

  await prisma.certificate.create({
    data: {
      studentId,
      schoolId,
      type: type as "BONAFIDE" | "TRANSFER" | "CHARACTER",
      content: templates[type] ?? "",
    },
  });

  revalidatePath("/dashboard/certificates");
}
