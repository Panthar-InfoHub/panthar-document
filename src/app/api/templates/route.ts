import { NextResponse } from "next/server";
import { getTemplatesCol, toObjectId } from "@/lib/mongodb";
import { DOCUMENT_TEMPLATES } from "@/lib/templates";
import { DocumentType } from "@/types/document";

// GET /api/templates - Returns all built-in + database templates
export async function GET() {
  try {
    let customTemplates: any[] = [];
    try {
      const templatesCol = await getTemplatesCol();
      customTemplates = await templatesCol
        .find({ deletedAt: null })
        .sort({ createdAt: -1 })
        .toArray();
    } catch (dbErr) {
      console.warn("CustomTemplate table query fallback:", dbErr);
    }

    const parsedCustom = customTemplates.map((t) => ({
      id: t._id.toString(),
      title: t.title,
      type: t.type as DocumentType,
      description: t.description || "",
      clauses: Array.isArray(t.clauses)
        ? t.clauses
        : typeof t.clauses === "string"
        ? JSON.parse(t.clauses)
        : [],
      sampleNotes: t.sampleNotes || "",
      bodyContent: t.bodyContent || "",
      isDefault: false,
      createdAt: t.createdAt instanceof Date ? t.createdAt.toISOString() : String(t.createdAt),
    }));

    // Convert built-in templates to same format
    const builtInTemplates = (Object.keys(DOCUMENT_TEMPLATES) as DocumentType[]).map((key) => {
      const tmpl = DOCUMENT_TEMPLATES[key];
      return {
        id: `builtin-${key}`,
        title: tmpl.title,
        type: tmpl.type,
        description: tmpl.description,
        clauses: tmpl.defaultClauses,
        sampleNotes: tmpl.sampleNotes,
        isDefault: true,
      };
    });

    return NextResponse.json({
      success: true,
      data: [...parsedCustom, ...builtInTemplates],
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch templates" },
      { status: 500 }
    );
  }
}

// POST /api/templates - Upload / create a new custom template
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, type, description, clauses, sampleNotes, bodyContent, organizationId } = body;

    if (!title || !title.trim()) {
      return NextResponse.json(
        { success: false, error: "Template title is required." },
        { status: 400 }
      );
    }

    const resolvedClauses = Array.isArray(clauses) ? clauses : [];
    const templatesCol = await getTemplatesCol();

    const orgOid = toObjectId(organizationId);

    const newTemplate = {
      title: title.trim(),
      type: type || "CUSTOM",
      description: description?.trim() || "",
      clauses: resolvedClauses,
      sampleNotes: sampleNotes?.trim() || "",
      bodyContent: bodyContent || null,
      organizationId: orgOid || organizationId || null,
      isDefault: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    };

    const res = await templatesCol.insertOne(newTemplate);
    const id = res.insertedId.toString();

    return NextResponse.json({
      success: true,
      data: {
        id,
        title: newTemplate.title,
        type: (newTemplate.type || "CUSTOM") as DocumentType,
        description: newTemplate.description,
        clauses: newTemplate.clauses,
        sampleNotes: newTemplate.sampleNotes,
        bodyContent: newTemplate.bodyContent || "",
        isDefault: false,
        createdAt: newTemplate.createdAt.toISOString(),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save template" },
      { status: 500 }
    );
  }
}
