import { NextRequest, NextResponse } from "next/server";
import { uploadObject } from "@/lib/storageClient";
import { verifyAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";

// POST /api/storage/presigned-upload - Upload asset (stamp, logo, or signature) to Cloud Storage
export async function POST(request: NextRequest) {
  try {
    // Authenticate user session
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const isAuth = token ? Boolean(await verifyAuthToken(token)) : false;

    // Allow public uploads only for candidate signatures from sign page, require auth for logos/stamps
    const body = await request.json();
    const { filename, fileBase64, contentType, category = "signatures" } = body;

    if (!fileBase64 || !filename) {
      return NextResponse.json(
        { success: false, error: "filename and fileBase64 are required." },
        { status: 400 }
      );
    }

    if (category !== "signatures" && !isAuth) {
      return NextResponse.json(
        { success: false, error: "Unauthorized to upload company assets." },
        { status: 401 }
      );
    }

    // Strip data URI prefix if present
    const base64Data = fileBase64.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    const mime = contentType || (filename.endsWith(".png") ? "image/png" : "image/svg+xml");
    const key = `${category}/${Date.now()}-${filename.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

    const result = await uploadObject({
      key,
      buffer,
      contentType: mime,
      isPublic: category === "branding",
    });

    return NextResponse.json({
      success: true,
      url: result.url,
      key: result.key,
      provider: result.provider,
    });
  } catch (error: any) {
    console.error("Storage upload API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload file to storage.", details: error.message },
      { status: 500 }
    );
  }
}

