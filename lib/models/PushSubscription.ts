import mongoose, { Schema, models } from "mongoose";

/** A browser or installed app in which an admin turned on notifications. */
export type IPushSubscription = {
  _id: string; // SHA-256 of the endpoint, so each device is stored once
  admin: string;
  device: string; // for example "Chrome on Android"
  endpoint: string;
  keys: { p256dh: string; auth: string };
  createdAt: Date;
  updatedAt: Date;
};

const PushSubscriptionSchema = new Schema<IPushSubscription>(
  {
    _id: { type: String, required: true },
    admin: { type: String, required: true, index: true },
    device: { type: String, required: true },
    endpoint: { type: String, required: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
  },
  { timestamps: true }
);

export const PushSubscription =
  (models.PushSubscription as mongoose.Model<IPushSubscription>) ||
  mongoose.model<IPushSubscription>("PushSubscription", PushSubscriptionSchema);
