import mongoose, { Schema, models } from "mongoose";

/** Remembers which notifications were sent, so that none is sent twice. */
export type ISentNotification = {
  _id: string; // what it was about, for example "reminder:<booking id>:<day>"
  createdAt: Date;
};

const SentNotificationSchema = new Schema<ISentNotification>(
  { _id: { type: String, required: true } },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const SentNotification =
  (models.SentNotification as mongoose.Model<ISentNotification>) ||
  mongoose.model<ISentNotification>("SentNotification", SentNotificationSchema);
