import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { refreshSite } from "@/lib/site-data";
import { Image } from "@/lib/models/Images";

type Params = {
  params: {
    id: string;
  };
};

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  await connectDB();
    const { id } = await context.params; 

  try {
    await Image.findByIdAndDelete(id);
    refreshSite();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
    });
  }
}
