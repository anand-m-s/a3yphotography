import { cache } from "react";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Package as PackageModel } from "@/lib/models/Package";
import type { Package, PackageInput } from "@/lib/packages";

/** The packages the website had before they could be changed in the dashboard. */
const FIRST_PACKAGES: (PackageInput & { _id: string })[] = [
  {
    _id: "6a5400000000000000000001",
    title: "Mini Session",
    duration: "1 Hour",
    price: 120,
    currency: "€",
    features: ["1 Location", "15 Edited Photos", "Basic Color Grading", "48hr Delivery"],
    active: true,
  },
  {
    _id: "6a5400000000000000000002",
    title: "Standard Session",
    duration: "2 Hours",
    price: 200,
    currency: "€",
    features: ["2 Locations", "30 Edited Photos", "Advanced Editing", "24hr Delivery"],
    active: true,
  },
  {
    _id: "6a5400000000000000000003",
    title: "Premium Session",
    duration: "4 Hours",
    price: 350,
    currency: "€",
    features: [
      "Multiple Locations",
      "60+ Edited Photos",
      "Premium Retouching",
      "Priority Delivery",
    ],
    active: true,
  },
];

let seeded = false;

/**
 * Stores the first packages, once per database. A note in the "seeds" collection remembers
 * that, so packages the admin deletes do not come back, even when none are left.
 */
async function seedPackages() {
  if (seeded) return;

  const seeds = mongoose.connection.collection<{ _id: string; createdAt: Date }>("seeds");
  if (!(await seeds.findOne({ _id: "packages" }))) {
    try {
      // fixed ids: a build reads the packages from several processes at the same time
      await PackageModel.bulkWrite(
        FIRST_PACKAGES.map(({ _id, ...pkg }, order) => ({
          updateOne: { filter: { _id }, update: { $setOnInsert: { ...pkg, order } }, upsert: true },
        })),
        { ordered: false }
      );
    } catch (error: any) {
      if (error?.code !== 11000) throw error; // another process was just ahead
    }
    await seeds.updateOne(
      { _id: "packages" },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
  }

  seeded = true;
}

/** Every package in display order, including the hidden ones. */
export const getAllPackages = cache(async (): Promise<Package[]> => {
  await connectDB();
  await seedPackages();
  const packages = await PackageModel.find().sort({ order: 1, createdAt: 1 }).lean();

  return packages.map((pkg: any) => ({
    _id: String(pkg._id),
    title: pkg.title,
    duration: pkg.duration,
    price: pkg.price,
    currency: pkg.currency,
    features: [...pkg.features],
    active: pkg.active,
  }));
});

/** The packages shown on the website, in display order. */
export const getPackages = async () => (await getAllPackages()).filter((pkg) => pkg.active);
