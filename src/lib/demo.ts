import { prisma } from "@/lib/prisma";

// The public demo school: the only place a login code may appear on screen.
export async function isDemoSchool(schoolId: string) {
  return (await prisma.user.count({ where: { schoolId, email: "admin@sunrise.edu" } })) > 0;
}
