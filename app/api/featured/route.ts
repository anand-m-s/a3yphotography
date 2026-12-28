import { NextResponse } from "next/server";
import { getFeatured } from "@/lib/site-data";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get("limit")) || 8;

  return NextResponse.json({ data: await getFeatured(limit) });
}
