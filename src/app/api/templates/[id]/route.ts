import { NextResponse } from "next/server";
import { getTemplatesCol, toObjectId } from "@/lib/mongodb";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id || id.startsWith("builtin-")) {
      return NextResponse.json(
        { success: false, error: "Cannot delete built-in system templates." },
        { status: 400 }
      );
    }

    const templatesCol = await getTemplatesCol();
    const oid = toObjectId(id);

    // Soft delete template
    await templatesCol.updateOne(
      oid ? { _id: oid } : { _id: id as any },
      { $set: { deletedAt: new Date(), updatedAt: new Date() } }
    );

    return NextResponse.json({
      success: true,
      message: "Template safely removed.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete template." },
      { status: 500 }
    );
  }
}
