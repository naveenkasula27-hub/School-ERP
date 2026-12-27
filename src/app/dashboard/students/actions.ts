"use server";

import { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";
import { nextAdmissionNumber } from "@/lib/admission-number";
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

  const school = await prisma.school.findUniqueOrThrow({
    where: { id: schoolId },
    select: { name: true },
  });

  // Auto-generate the next admission number for this school. Retry if two
  // admissions are saved at the same moment and both pick the same number.
  for (let attempt = 0; ; attempt++) {
    const existing = await prisma.student.findMany({
      where: { schoolId },
      select: { admissionNumber: true },
    });
    const admissionNumber = nextAdmissionNumber(
      school.name,
      existing.map((s) => s.admissionNumber),
    );

    try {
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
      break;
    } catch (err) {
      const duplicate =
        err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
      if (!duplicate || attempt >= 2) throw err;
    }
  }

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
