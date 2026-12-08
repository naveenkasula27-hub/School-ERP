import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function isSchoolAdmin() {
  const session = await auth();
  const role = session?.user?.role;
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export async function requireSchoolId() {
  const session = await auth();
  if (!session?.user?.schoolId) {
    redirect("/login");
  }
  return session.user.schoolId;
}
