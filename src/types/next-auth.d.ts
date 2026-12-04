import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      schoolId: string | null;
      phone?: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: string;
    schoolId: string | null;
    phone?: string;
  }
}
