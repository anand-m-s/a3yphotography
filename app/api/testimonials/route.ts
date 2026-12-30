import { NextRequest, NextResponse, after } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Testimonial, isDuplicateQuote } from "@/lib/models/Testimonial";
import { verifyTestimonialTicket } from "@/lib/auth";
import { getUploadedTestimonialUrl } from "@/lib/cloudinary";
import { notifyNewTestimonial } from "@/lib/push";
import { getPublicTestimonials } from "@/lib/site-data";

const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status });

export async function GET() {
  return NextResponse.json({ success: true, data: await getPublicTestimonials() });
}

/** Step 2 of a review, after the photo upload. Step 1 is /api/testimonials/start. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);

    const review = verifyTestimonialTicket(body?.ticket);
    if (!review) return fail(400, "Your review session has expired. Please submit again.");

    const src = getUploadedTestimonialUrl(review.id, body.version, body.signature);
    if (!src) return fail(400, "The photo upload could not be confirmed. Please try again.");

    await connectDB();
    if (await isDuplicateQuote(review.quote)) {
      return fail(409, "This review has already been submitted. Thank you!");
    }

    // the id comes from the ticket, so using a ticket twice hits the unique _id
    await Testimonial.create({
      _id: review.id,
      name: review.name,
      quote: review.quote,
      src,
      status: "pending",
    });
    // once the visitor has the answer, so notifications can never delay or break a review
    after(() => notifyNewTestimonial(review.id));

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    if (error?.code === 11000) {
      return fail(409, "This review has already been submitted. Thank you!");
    }
    console.error("Error creating testimonial:", error);
    return fail(500, "Something went wrong. Please try again.");
  }
}
