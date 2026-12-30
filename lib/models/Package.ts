import mongoose, { Schema, models } from "mongoose";
import { CURRENCIES, type PackageInput } from "@/lib/packages";

export type IPackage = PackageInput & {
  order: number; // position on the website, lowest first
  createdAt: Date;
  updatedAt: Date;
};

const PackageSchema = new Schema<IPackage>(
  {
    title: { type: String, required: true },
    duration: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: Object.keys(CURRENCIES), required: true },
    features: { type: [String], default: [] },
    order: { type: Number, required: true },
    active: { type: Boolean, default: true, required: true },
  },
  { timestamps: true }
);

// bookings refer to a package by its title; ignores upper and lower case
PackageSchema.index({ title: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

export const Package = models.Package || mongoose.model<IPackage>("Package", PackageSchema);
