import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { signGalleryUpload } from "@/lib/cloudinary";

/** Lets a logged-in admin upload gallery images straight to Cloudinary. */
export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    return NextResponse.json({ success: true, upload: signGalleryUpload() });
  } catch (error) {
    console.error("Error signing upload:", error);
    return NextResponse.json(
      { success: false, message: "Image uploads are not configured" },
      { status: 500 }
    );
  }
}
