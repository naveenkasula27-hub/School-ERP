"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { assertEnquiry, assertSection } from "@/lib/ownership";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createStudent(formData: FormData) {
  const schoolId = await requireSchoolId();

  const firstName = formData.get("firstName") as string;
  const lastName = (formData.get("lastName") as string) || null;
  const dobRaw = (formData.get("dob") as string) || null;
  const gender = (formData.get("gender") as string) || null;
  const guardianName = formData.get("guardianName") as string;
  const guardianPhone = formData.get("guardianPhone") as string;
  const sectionId = (formData.get("sectionId") as string) || null;
  const rollNumberRaw = formData.get("rollNumber") as string;
  const enquiryId = (formData.get("enquiryId") as string) || null;

  if (sectionId) await assertSection(schoolId, sectionId);
  if (enquiryId) await assertEnquiry(schoolId, enquiryId);

  // Auto-generate the next admission number for this school.
  const lastStudent = await prisma.student.findFirst({
    where: { schoolId },
    orderBy: { createdAt: "desc" },
  });
  const nextNumber = lastStudent
    ? parseInt(lastStudent.admissionNumber.replace(/\D/g, ""), 10) + 1
    : 1001;
  const admissionNumber = `SPS${nextNumber}`;

  await prisma.student.create({
    data: {
      admissionNumber,
      firstName,
      lastName,
      dob: dobRaw ? new Date(dobRaw) : null,
      gender,
      guardianName,
      guardianPhone,
      sectionId,
      rollNumber: rollNumberRaw ? parseInt(rollNumberRaw, 10) : null,
      schoolId,
    },
  });

  if (enquiryId) {
    await prisma.enquiry.update({
      where: { id: enquiryId },
      data: { status: "ADMITTED" },
    });
    revalidatePath("/dashboard/enquiries");
  }

  revalidatePath("/dashboard/students");
  redirect("/dashboard/students");
}
