import type { SignedUpload } from "@/lib/cloudinary";

type UploadedImage = { secure_url: string; version: number; signature: string };

/** Sends a file from the browser to Cloudinary, using permission signed by our server. */
export async function uploadImage(file: File, upload: SignedUpload): Promise<UploadedImage> {
  const data = new FormData();
  for (const [key, value] of Object.entries(upload.fields)) data.append(key, value);
  data.append("file", file);

  const res = await fetch(upload.url, { method: "POST", body: data });
  if (!res.ok) throw new Error("Image upload failed");
  return res.json();
}
