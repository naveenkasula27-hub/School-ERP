"use server";

import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { assertEnquiry } from "@/lib/ownership";
import { revalidatePath } from "next/cache";

export async function createEnquiry(formData: FormData) {
  const schoolId = await requireSchoolId();

  await prisma.enquiry.create({
    data: {
      schoolId,
      childName: formData.get("childName") as string,
      guardianName: formData.get("guardianName") as string,
      phone: formData.get("phone") as string,
      interestedClass: (formData.get("interestedClass") as string) || null,
      source: formData.get("source") as
        | "WEBSITE"
        | "WHATSAPP"
        | "WALK_IN"
        | "REFERRAL"
        | "PHONE"
        | "OTHER",
      notes: (formData.get("notes") as string) || null,
    },
  });

  revalidatePath("/dashboard/enquiries");
}

export async function updateEnquiryStatus(formData: FormData) {
  const schoolId = await requireSchoolId();

  const id = formData.get("id") as string;
  const status = formData.get("status") as
    | "NEW"
    | "CONTACTED"
    | "VISIT_SCHEDULED"
    | "ADMITTED"
    | "LOST";

  await assertEnquiry(schoolId, id);

  await prisma.enquiry.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/dashboard/enquiries");
}
