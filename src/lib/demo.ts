import { prisma } from "@/lib/prisma";

// The shared public demo login. Its password must keep working for every visitor.
export const DEMO_ADMIN_EMAIL = "admin@sunrise.edu";

// The public demo school: the only place a login code may appear on screen.
export async function isDemoSchool(schoolId: string) {
  return (await prisma.user.count({ where: { schoolId, email: DEMO_ADMIN_EMAIL } })) > 0;
}
