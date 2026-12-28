import mongoose, { Schema, Document, models } from "mongoose";

export interface ITestimonial extends Document {
  name: string;
  quote: string;
  src: string;     // Cloudinary URL
  status?: "pending" | "approved"; // missing on older reviews, which count as approved
  createdAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    name: { type: String, required: true },
    quote: { type: String, required: true },
    src: { type: String, required: true },
    // no default on purpose: it would make older reviews look pending
    status: { type: String, enum: ["pending", "approved"] },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Testimonial =
  models.Testimonial ||
  mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);

/** Same text already submitted? Ignores upper and lower case. */
export const isDuplicateQuote = async (quote: string) =>
  (await Testimonial.exists({ quote }).collation({ locale: "en", strength: 2 })) !== null;
