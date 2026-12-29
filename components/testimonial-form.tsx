"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { FormNotice, NoticeLink } from "@/components/legal/form-notice";
import { useTurnstile } from "@/components/use-turnstile";
import { postJson } from "@/lib/post-json";
import { uploadImage } from "@/lib/upload";
import {
  NAME_MAX,
  PHOTO_MAX_BYTES,
  QUOTE_MAX,
  QUOTE_MIN,
  validateTestimonial,
} from "@/lib/testimonial-rules";

type FormState = {
  name: string;
  quote: string;
  file: File | null;
  src: string; // preview URL from file
};

const emptyForm: FormState = { name: "", quote: "", file: null, src: "" };

const GENERIC_ERROR = "Something went wrong. Please try again.";

export function TestimonialForm() {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const { containerRef, start, getToken, reset } = useTurnstile("testimonial");

  // free the previous preview when the photo changes
  useEffect(() => {
    if (!form.src) return;
    return () => URL.revokeObjectURL(form.src);
  }, [form.src]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so the same photo can be chosen again
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      toast.error("Please choose a photo smaller than 10 MB.");
      return;
    }

    setForm((prev) => ({ ...prev, file, src: URL.createObjectURL(file) }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const review = validateTestimonial(form);
    if (!review.ok) {
      toast.error(review.message);
      return;
    }
    if (!form.file) {
      toast.error("Please add a photo.");
      return;
    }

    setSubmitting(true);

    try {
      const turnstileToken = await getToken();
      if (!turnstileToken) {
        toast.error("The spam check could not finish. Please try again.");
        return;
      }

      // 1️⃣ check the review and get permission for one upload
      const started = await postJson("/api/testimonials/start", {
        name: review.name,
        quote: review.quote,
        turnstileToken,
      });
      if (started.error) {
        toast.error(started.error);
        return;
      }

      // 2️⃣ upload the photo to Cloudinary
      const photo = await uploadImage(form.file, started.data.upload);

      // 3️⃣ save the review for approval
      const saved = await postJson("/api/testimonials", {
        ticket: started.data.ticket,
        version: photo.version,
        signature: photo.signature,
      });
      if (saved.error) {
        toast.error(saved.error);
        return;
      }

      toast.success("Thank you! Your review will appear once it has been approved.");
      setForm(emptyForm);
    } catch (err) {
      console.error("Error submitting testimonial:", err);
      toast.error(GENERIC_ERROR);
    } finally {
      reset();
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      onFocusCapture={start}
      className="rounded-3xl border border-border bg-white/60 dark:bg-neutral-900/70 backdrop-blur-sm p-6 md:p-8 shadow-lg max-w-xl mx-auto transition-colors"
    >
      {/* header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-serif font-semibold leading-tight text-black dark:text-white">
            Leave a Review
          </h2>
          <p className="text-sm text-muted-foreground dark:text-neutral-300 mt-1">
            Loved your shoot? Leave a quick review, it means a lot
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        {/* Name */}
        <label className="block">
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Name</span>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your name"
            required
            minLength={2}
            maxLength={NAME_MAX}
            className="mt-2 block w-full rounded-lg border border-input bg-white/0 dark:bg-transparent px-4 py-3 text-sm placeholder:text-neutral-500 dark:placeholder:text-neutral-400 text-black dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-300 transition"
          />
        </label>

        {/* Photo + Avatar preview */}
        <div>
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Photo</span>

          <div className="mt-2 flex items-center gap-4">
            {/* avatar preview */}
            <div className="w-16 h-16 rounded-full overflow-hidden bg-neutral-50 dark:bg-neutral-800 flex items-center justify-center border border-border">
              {form.src ? (
                <img src={form.src} alt="The photo you chose" className="w-full h-full object-cover" />
              ) : (
                <div className="text-sm text-neutral-500 dark:text-neutral-400">
                  {form.name ? form.name.charAt(0).toUpperCase() : "📷"}
                </div>
              )}
            </div>

            {/* styled file input */}
            <div className="flex-1 rounded-lg has-[:focus-visible]:ring-2 ring-indigo-500 dark:ring-indigo-300">
              <label
                htmlFor="testimonial-photo"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-input cursor-pointer text-sm hover:bg-neutral-50 hover:dark:bg-neutral-800 transition text-neutral-800 dark:text-neutral-100"
              >
                {/* icon */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-neutral-600 dark:text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M16 8l-4-4m0 0L8 8m4-4v12" />
                </svg>

                <span className="text-sm">Choose photo</span>
              </label>
              <input
                id="testimonial-photo"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </div>
          </div>
        </div>

        {/* Testimonial */}
        <label className="block">
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Your Review</span>
          <textarea
            name="quote"
            value={form.quote}
            onChange={handleChange}
            placeholder="Write a short review — what did you love?"
            required
            minLength={QUOTE_MIN}
            maxLength={QUOTE_MAX}
            className="mt-2 block w-full min-h-[110px] rounded-lg border border-input bg-white/0 dark:bg-transparent px-4 py-3 text-sm placeholder:text-neutral-500 dark:placeholder:text-neutral-400 text-black dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-300 transition resize-none"
          />
        </label>

        {/* small helper row */}
        <div className="flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
          <div>
            {/* <span className="underline">guidelines</span> */}
          </div>
          <div>{form.quote.length}/{QUOTE_MAX}</div>
        </div>

        <FormNotice id="testimonial-privacy">
          By sending this form, you agree that your name, photo and review may be shown publicly on
          this website. I read each review before it appears; the website does not check whether the
          writer booked a session. The photo is stored with Cloudinary. You can ask me to remove
          everything at any time. More in the{" "}
          <NoticeLink href="/privacy-policy">Privacy Policy</NoticeLink>.
        </FormNotice>

        {/* Submit */}
        <div>
          {/* Spam check: takes no space unless Cloudflare needs the visitor to click */}
          <div ref={containerRef} />
          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            aria-describedby="testimonial-privacy"
            className="cursor-pointer w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-shadow shadow-md
     bg-black text-white hover:bg-neutral-900
     dark:bg-white dark:text-black dark:hover:bg-neutral-200
     disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                <span>Sending...</span>
              </>
            ) : (
              "Submit Review"
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
