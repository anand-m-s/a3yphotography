import mongoose, { Schema, models } from "mongoose";

export interface IRateLimit {
  _id: string; // "<action>:<client>:<window number>"
  count: number;
  expiresAt: Date;
}

const RateLimitSchema = new Schema<IRateLimit>({
  _id: { type: String, required: true },
  count: { type: Number, required: true, default: 0 },
  // MongoDB removes each record by itself once this time has passed
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
});

export const RateLimit =
  models.RateLimit || mongoose.model<IRateLimit>("RateLimit", RateLimitSchema);
