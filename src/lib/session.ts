import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function requireSchoolId() {
  const session = await auth();
  if (!session?.user?.schoolId) {
    redirect("/login");
  }
  return session.user.schoolId;
}
