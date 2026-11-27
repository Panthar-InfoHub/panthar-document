import { NextRequest, NextResponse } from "next/server";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const cookie = req.cookies.get(AUTH_COOKIE_NAME);

  if (!cookie || !cookie.value) {
    return NextResponse.json({ authenticated: false, member: null }, { status: 401 });
  }

  const payload = await verifyAuthToken(cookie.value);

  if (!payload) {
    return NextResponse.json({ authenticated: false, member: null }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    member: payload,
  });
}
