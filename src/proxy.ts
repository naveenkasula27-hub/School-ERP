import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const role = req.auth?.user?.role;
  const isLoggedIn = !!req.auth;

  if (nextUrl.pathname.startsWith("/dashboard")) {
    if (!isLoggedIn || role === "PARENT") {
      return NextResponse.redirect(new URL("/login", nextUrl.origin));
    }
  }

  if (nextUrl.pathname.startsWith("/portal") && nextUrl.pathname !== "/portal/login") {
    if (!isLoggedIn || role !== "PARENT") {
      return NextResponse.redirect(new URL("/portal/login", nextUrl.origin));
    }
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/portal/:path*"],
};
