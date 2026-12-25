import { NextResponse } from "next/server";
import { issueCaptcha } from "@/lib/demo-captcha";

// The home page is prerendered and must stay that way, so the question cannot be
// baked into it: every visitor would get the same one. The form asks for its own
// after it loads.
export const dynamic = "force-dynamic";

export function GET() {
  const { a, b, token } = issueCaptcha();
  return NextResponse.json({ a, b, token }, { headers: { "cache-control": "no-store" } });
}
