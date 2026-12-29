import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { refreshSite } from "@/lib/site-data";
import { deleteUploadedPhoto } from "@/lib/cloudinary";
import { Image } from "@/lib/models/Images";
import { Testimonial } from "@/lib/models/Testimonial";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/** Approves a review so that it appears on the website. */
export async function PATCH(
  req: NextRequest,
  context: RouteContext
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => null);

    if (body?.status !== "approved") {
      return NextResponse.json(
        { success: false, message: "status must be approved" },
        { status: 400 }
      );
    }

    await connectDB();
    const doc = await Testimonial.findByIdAndUpdate(
      id,
      { $set: { status: "approved" } },
      { returnDocument: "after" }
    );

    if (!doc) {
      return NextResponse.json(
        { success: false, message: "Not found" },
        { status: 404 }
      );
    }

    refreshSite();
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    console.error("Failed to approve testimonial:", err);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: RouteContext
) {
  const denied = requireAdmin(_req);
  if (denied) return denied;

  await connectDB();

  const { id } = await context.params;

  try {
    const doc = await Testimonial.findByIdAndDelete(id);

    if (!doc) {
      return NextResponse.json(
        { success: false, message: "Not found" },
        { status: 404 }
      );
    }

    refreshSite();

    // the review is gone; take its photo along, unless it is used elsewhere on the website
    const usedElsewhere =
      (await Image.exists({ url: doc.src })) || (await Testimonial.exists({ src: doc.src }));
    const photoDeleted = usedElsewhere ? true : await deleteUploadedPhoto(doc.src);

    return NextResponse.json({ success: true, photoDeleted });
  } catch (err: any) {
    console.error("Failed to delete testimonial:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Server error" },
      { status: 500 }
    );
  }
}
