import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { Package } from "@/lib/models/Package";
import { getAllPackages } from "@/lib/package-store";
import { cleanPackage, validatePackage } from "@/lib/packages";
import { refreshSite } from "@/lib/site-data";

const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status });

/** All packages in display order, including the hidden ones. */
export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    return NextResponse.json({ success: true, data: await getAllPackages() });
  } catch (error) {
    console.error("Failed to load packages:", error);
    return fail(500, "Server error");
  }
}

/** Adds a package, after the existing ones. */
export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const pkg = cleanPackage(await req.json().catch(() => null));
    const problem = Object.values(validatePackage(pkg))[0];
    if (problem) return fail(400, problem);

    await getAllPackages(); // connects, and stores the first packages in a new database
    const last = await Package.findOne().sort({ order: -1 }).select("order").lean();
    const created = await Package.create({ ...pkg, order: last ? last.order + 1 : 0 });

    refreshSite();
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error: any) {
    if (error?.code === 11000) return fail(409, "There is already a package with this title.");
    console.error("Failed to add package:", error);
    return fail(500, "Server error");
  }
}

/** Changes the display order. Expects the ids of all packages in their new order. */
export async function PUT(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json().catch(() => null);
    if (!Array.isArray(body?.ids)) return fail(400, "ids[] is required");
    const ids = new Set<string>(body.ids.map(String));

    const existing = await getAllPackages();
    if (ids.size !== existing.length || !existing.every((pkg) => ids.has(pkg._id))) {
      return fail(409, "The packages have changed in the meantime. Please reload the page.");
    }

    if (ids.size > 0) {
      await Package.bulkWrite(
        [...ids].map((_id, order) => ({
          updateOne: { filter: { _id }, update: { $set: { order } } },
        }))
      );
    }

    refreshSite();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to reorder packages:", error);
    return fail(500, "Server error");
  }
}
