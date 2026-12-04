import type { NextAuthConfig } from "next-auth";

// Edge-safe config: no Prisma, no Credentials provider here.
// Used directly by middleware; extended with the real provider in auth.ts.
export const authConfig: NextAuthConfig = {
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    authorized({ auth }) {
      return !!auth?.user;
    },
    jwt: async ({ token, user }) => {
      if (user) {
        token.role = user.role;
        token.schoolId = user.schoolId;
        token.phone = (user as { phone?: string }).phone;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = token.sub as string;
        session.user.role = token.role as string;
        session.user.schoolId = token.schoolId as string | null;
        session.user.phone = token.phone as string | undefined;
      }
      return session;
    },
  },
};
