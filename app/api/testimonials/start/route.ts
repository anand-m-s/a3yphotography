import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { isDuplicateQuote } from "@/lib/models/Testimonial";
import { signTestimonialTicket } from "@/lib/auth";
import { signTestimonialUpload } from "@/lib/cloudinary";
import { getClientIp, hitRateLimit } from "@/lib/rate-limit";
import { validateTestimonial } from "@/lib/testimonial-rules";
import { verifyTurnstile } from "@/lib/turnstile";

const HOUR_MS = 60 * 60 * 1000;

const fail = (status: number, message: string, headers?: Record<string, string>) =>
  NextResponse.json({ success: false, message }, { status, headers });

/**
 * Step 1 of a review: check the visitor and the text, then allow exactly one photo upload.
 * Step 2 is POST /api/testimonials, which needs the ticket returned here.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);

    const review = validateTestimonial(body);
    if (!review.ok) return fail(400, review.message);

    const token = body.turnstileToken;
    if (typeof token !== "string" || !token || token.length > 2048) {
      return fail(400, "Please complete the spam check and try again.");
    }

    const ip = getClientIp(req);
    const perVisitor = await hitRateLimit({
      action: "testimonial",
      client: ip,
      max: 5,
      windowMs: HOUR_MS,
    });
    if (!perVisitor.allowed) {
      return fail(429, "Too many attempts. Please try again later.", {
        "Retry-After": String(perVisitor.retryAfterSeconds),
      });
    }

    if (!(await verifyTurnstile(token, ip))) {
      return fail(403, "The spam check did not pass. Please try again.");
    }

    // counted only after the bot check, so bots cannot use up the allowance
    const everyone = await hitRateLimit({
      action: "testimonial-all",
      client: "all",
      max: 50,
      windowMs: 24 * HOUR_MS,
    });
    if (!everyone.allowed) {
      return fail(429, "We can't accept more reviews today. Please try again tomorrow.");
    }

    await connectDB();
    if (await isDuplicateQuote(review.quote)) {
      return fail(409, "This review has already been submitted. Thank you!");
    }

    const id = new mongoose.Types.ObjectId().toString();
    return NextResponse.json({
      success: true,
      ticket: signTestimonialTicket({ id, name: review.name, quote: review.quote }),
      upload: signTestimonialUpload(id),
    });
  } catch (error) {
    console.error("Error starting testimonial:", error);
    return fail(500, "Something went wrong. Please try again.");
  }
}
