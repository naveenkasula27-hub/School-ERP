import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";
import { clientIp, releaseAttempt, takeAttempt } from "@/lib/rate-limit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      id: "staff",
      name: "Staff Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials, request) => {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const who = email.toLowerCase();
        const ip = clientIp(request.headers);
        const attempt = await takeAttempt([
          { key: `login:${who}:${ip}`, max: 5 },
          { key: `login:${who}`, max: 30 },
          { key: `login-ip:${ip}`, max: 50 },
        ]);
        if (!attempt) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        await releaseAttempt(attempt);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          schoolId: user.schoolId,
        };
      },
    }),
    Credentials({
      id: "parent-otp",
      name: "Parent OTP Login",
      credentials: {
        phone: { label: "Phone", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      authorize: async (credentials, request) => {
        const phone = credentials?.phone as string | undefined;
        const otp = credentials?.otp as string | undefined;
        if (!phone || !otp) return null;

        const attempt = await takeAttempt([
          { key: `otp:${phone}`, max: 5 },
          { key: `otp-ip:${clientIp(request.headers)}`, max: 30 },
        ]);
        if (!attempt) return null;

        const record = await prisma.otpCode.findFirst({
          where: { phone, code: otp, consumedAt: null, expiresAt: { gt: new Date() } },
          orderBy: { createdAt: "desc" },
        });
        if (!record) return null;

        // Only one request can consume a code.
        const consumed = await prisma.otpCode.updateMany({
          where: { id: record.id, consumedAt: null },
          data: { consumedAt: new Date() },
        });
        if (consumed.count !== 1) return null;

        await releaseAttempt(attempt);

        return {
          id: `parent-${phone}`,
          name: "Parent",
          role: "PARENT",
          schoolId: record.schoolId,
          phone,
        };
      },
    }),
  ],
});
