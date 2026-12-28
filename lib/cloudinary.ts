import { createHash, timingSafeEqual } from "node:crypto";

// Server only: uses CLOUDINARY_API_SECRET, so never import this from a client component.

const FOLDER = "a3yphotography";

type UploadParams = Record<string, string>;

export type SignedUpload = { url: string; fields: UploadParams };

function getConfig() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary is not configured");
  }
  return { cloudName, apiKey, apiSecret };
}

// https://cloudinary.com/documentation/authentication_signatures
function sign(params: UploadParams, apiSecret: string) {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(payload + apiSecret).digest("hex");
}

/** Everything the browser must send, next to the file, to upload straight to Cloudinary. */
function signedUpload(params: UploadParams): SignedUpload {
  const { cloudName, apiKey, apiSecret } = getConfig();
  const signed = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };

  return {
    url: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    fields: { ...signed, api_key: apiKey, signature: sign(signed, apiSecret) },
  };
}

/** Gallery upload by the admin. One signature can be used for a whole batch. */
export const signGalleryUpload = () => signedUpload({ folder: FOLDER });

const testimonialPublicId = (id: string) => `${FOLDER}/testimonials/${id}`;

/** One visitor photo: fixed name, images only, resized and converted to JPG on arrival. */
export const signTestimonialUpload = (id: string) =>
  signedUpload({
    public_id: testimonialPublicId(id),
    allowed_formats: "jpg,jpeg,png,webp,avif,heic,heif",
    format: "jpg",
    overwrite: "false",
    transformation: "c_limit,h_1200,w_1200",
  });

/**
 * Removes an uploaded photo for good. Returns false when it could not be removed.
 * Only the live website may do this: a local copy or a preview uses the same Cloudinary
 * account, and would take away photos that the live website still shows.
 */
export async function deleteUploadedPhoto(photoUrl: string) {
  if (process.env.VERCEL_ENV !== "production") return true;

  try {
    const { cloudName, apiKey, apiSecret } = getConfig();

    // only photos in our own folder: .../image/upload/v<version>/a3yphotography/<name>.<type>
    const url = new URL(photoUrl);
    const [, cloud, publicId] =
      url.pathname.match(/^\/([^/]+)\/image\/upload\/v\d+\/(.+)\.[a-z0-9]+$/i) ?? [];
    if (url.host !== "res.cloudinary.com" || cloud !== cloudName || !publicId?.startsWith(`${FOLDER}/`)) {
      return false;
    }

    const params = {
      invalidate: "true", // also from Cloudinary's delivery servers
      public_id: decodeURIComponent(publicId),
      timestamp: String(Math.floor(Date.now() / 1000)),
    };
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: "POST",
      body: new URLSearchParams({ ...params, api_key: apiKey, signature: sign(params, apiSecret) }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const { result } = await res.json();
    if (result === "ok" || result === "not found") return true;

    console.error("Cloudinary did not delete the photo:", res.status);
  } catch (error) {
    console.error("Deleting the photo failed:", error);
  }
  return false;
}

/**
 * Cloudinary signs its upload responses. Checking that signature proves the photo
 * was really uploaded. Returns the photo's URL, or null when the proof is wrong.
 */
export function getUploadedTestimonialUrl(id: string, version: unknown, signature: unknown) {
  if (!/^\d{1,15}$/.test(String(version)) || typeof signature !== "string") return null;

  const { cloudName, apiSecret } = getConfig();
  const publicId = testimonialPublicId(id);
  const expected = Buffer.from(sign({ public_id: publicId, version: String(version) }, apiSecret));
  const received = Buffer.from(signature);

  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;

  return `https://res.cloudinary.com/${cloudName}/image/upload/v${version}/${publicId}.jpg`;
}
