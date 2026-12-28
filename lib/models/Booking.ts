import mongoose, { Schema, models } from "mongoose";
import { BOOKING_STATUSES, type SavedBooking } from "@/lib/booking";

export type IBooking = Omit<SavedBooking, "_id" | "createdAt"> & {
  createdAt: Date;
  updatedAt: Date;
};

const BookingSchema = new Schema<IBooking>(
  {
    package: { type: String, required: true },
    name: { type: String, required: true },
    phone: { type: String, default: "" }, // only bookings added by the admin may miss it
    date: { type: String, required: true, index: true }, // YYYY-MM-DD, the day at the location
    location: { type: String, required: true },
    details: { type: String, default: "" },
    status: { type: String, enum: BOOKING_STATUSES, default: "pending", required: true },
    source: { type: String, enum: ["website", "manual"], required: true },
  },
  { timestamps: true }
);

export const Booking = models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);
