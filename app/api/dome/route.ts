import { NextResponse } from "next/server";
import { getDomeImages } from "@/lib/site-data";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get("limit")) || 12;

  return NextResponse.json({ data: await getDomeImages(limit) });
}
