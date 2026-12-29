import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { refreshSite } from "@/lib/site-data";
import { Category } from "@/lib/models/Category";
import { Image } from "@/lib/models/Images";

type Params = { params: { id: string } };

// same helper if you want slug to update when name changes
const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");

export async function PATCH(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }) {
  const denied = requireAdmin(_req);
  if (denied) return denied;

  try {
    const { id } = await context.params;
    await connectDB();
    const body = await _req.json();

    if (!body.name) {
      return NextResponse.json(
        { success: false, message: "name is required" },
        { status: 400 }
      );
    }

    const slug = slugify(body.name);

    const updated = await Category.findByIdAndUpdate(
      id,
      {
        $set: {
          name: body.name,
          slug,
        },
      },
      { returnDocument: "after" }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Category not found" },
        { status: 404 }
      );
    }

    refreshSite();
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error("Update category error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "Category with similar name/slug already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(_req);
  if (denied) return denied;

  try {
    const { id } = await context.params;

    await connectDB();

    // its photos would stay on the website without a category, out of reach of the dashboard
    const photos = await Image.countDocuments({ category: id });
    if (photos > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `This category still has ${photos} ${photos === 1 ? "photo" : "photos"}. Delete them first under Images.`,
        },
        { status: 409 }
      );
    }

    const deleted = await Category.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Category not found" },
        { status: 404 }
      );
    }

    refreshSite();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Delete category error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

