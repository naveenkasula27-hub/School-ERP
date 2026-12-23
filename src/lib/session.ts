import { auth } from "@/auth";
import { redirect } from "next/navigation";

async function hasRole(...roles: string[]) {
  const session = await auth();
  return roles.includes(session?.user?.role ?? "");
}

export async function isSchoolAdmin() {
  return hasRole("ADMIN", "SUPER_ADMIN");
}

export async function canManageFees() {
  return hasRole("ADMIN", "SUPER_ADMIN", "ACCOUNTANT");
}

export async function canManageExams() {
  return hasRole("ADMIN", "SUPER_ADMIN", "TEACHER");
}

export async function requireSchoolId() {
  const session = await auth();
  // Parents carry a schoolId too, so staff pages and actions must turn them away.
  if (!session?.user?.schoolId || session.user.role === "PARENT") {
    redirect("/login");
  }
  return session.user.schoolId;
}
