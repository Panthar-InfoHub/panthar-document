import { NextRequest, NextResponse } from "next/server";
import { verifyMemberCredentials, signAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    const result = await verifyMemberCredentials(email, password);

    if (!result.success || !result.member) {
      return NextResponse.json(
        { success: false, error: result.error || "Authentication failed." },
        { status: 401 }
      );
    }

    const token = await signAuthToken(result.member);

    const response = NextResponse.json({
      success: true,
      member: {
        id: result.member.id,
        name: result.member.name,
        email: result.member.email,
        role: result.member.role,
        designation: result.member.designation,
        company: result.member.company,
        avatarInitials: result.member.avatarInitials,
      },
    });

    // Set secure HTTP-only cookie
    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("Login API error:", err);
    return NextResponse.json(
      { success: false, error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
