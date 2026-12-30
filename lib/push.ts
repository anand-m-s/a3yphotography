import { createHash } from "node:crypto";
import { WebPushError, sendNotification } from "web-push";
import { getAdmins } from "@/lib/auth";
import { formatDay, type Booking } from "@/lib/booking";
import { PushSubscription, type IPushSubscription } from "@/lib/models/PushSubscription";
import { SentNotification } from "@/lib/models/SentNotification";
import { Testimonial } from "@/lib/models/Testimonial";
import { connectDB } from "@/lib/mongodb";
import { SITE_URL } from "@/lib/seo";

// Web Push: the browser makers deliver the messages for free, and VAPID keys prove that
// they come from this website. Without the keys, notifications are simply off.

type Message = {
  title: string;
  body: string;
  url: string;
  tag: string;
  keepSeconds?: number; // how long it waits for a phone that is off
};

const KEEP_SECONDS = 7 * 24 * 60 * 60;
const RETRY_MS = 2000;
const PREVIEW_LENGTH = 100;

function getVapid() {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  return publicKey && privateKey ? { subject: SITE_URL, publicKey, privateKey } : null;
}

/** Browsers need this one to register. Null when notifications are not set up. */
export const getPublicKey = () => getVapid()?.publicKey ?? null;

// The server sends requests to these addresses, so only real push services are allowed:
// Chrome, Edge and Samsung Internet; Safari; Firefox; Edge on Windows.
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;

/** Checks what a browser sent. Returns null when it is not a usable subscription. */
export function readSubscription(input: any) {
  const endpoint = input?.endpoint;
  const p256dh = input?.keys?.p256dh;
  const auth = input?.keys?.auth;

  if (typeof endpoint !== "string" || endpoint.length > 1000 || !URL.canParse(endpoint)) return null;
  const url = new URL(endpoint);
  if (url.protocol !== "https:" || url.port || !PUSH_HOSTS.test(url.hostname)) return null;
  if (typeof p256dh !== "string" || !/^[\w-]{87}=?$/.test(p256dh)) return null;
  if (typeof auth !== "string" || !/^[\w-]{22}(==)?$/.test(auth)) return null;

  const id = createHash("sha256").update(endpoint).digest("hex");
  return { id, endpoint, keys: { p256dh, auth } };
}

/** A name to recognise the device by, such as "Safari on iPhone". */
export function describeDevice(userAgent: string) {
  const find = (names: [RegExp, string][]) => names.find(([test]) => test.test(userAgent))?.[1];
  const browser = find([
    [/Edg/, "Edge"],
    [/SamsungBrowser/, "Samsung Internet"],
    [/OPR/, "Opera"],
    [/Firefox|FxiOS/, "Firefox"],
    [/Chrome|CriOS/, "Chrome"],
    [/iPhone|iPad|Safari/, "Safari"],
  ]);
  const system = find([
    [/iPhone/, "iPhone"],
    [/iPad/, "iPad"],
    [/Android/, "Android"],
    [/Windows/, "Windows"],
    [/Macintosh/, "Mac"],
    [/CrOS/, "ChromeOS"],
    [/Linux/, "Linux"],
  ]);
  return `${browser ?? "Browser"} on ${system ?? "unknown device"}`;
}

/**
 * Sends to one device, with a second attempt when the push service is briefly unavailable.
 * Forgets the device when its subscription has ended.
 */
export async function sendPush(
  target: IPushSubscription,
  message: Message,
  retry = true
): Promise<boolean> {
  const vapidDetails = getVapid();
  if (!vapidDetails) return false;

  const { keepSeconds = KEEP_SECONDS, ...content } = message;
  try {
    await sendNotification(
      { endpoint: target.endpoint, keys: target.keys },
      JSON.stringify(content),
      { vapidDetails, TTL: keepSeconds, urgency: "high", timeout: 8000 }
    );
    return true;
  } catch (error) {
    const status = error instanceof WebPushError ? error.statusCode : undefined;
    if (status === 404 || status === 410) {
      await PushSubscription.deleteOne({ _id: target._id });
    } else if (retry && (!status || status === 429 || status >= 500)) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
      return sendPush(target, message, false); // the same tag, so it never shows twice
    } else {
      // without the endpoint: whoever knows it could disturb the device
      console.error(`Push to ${target.device} failed:`, status ?? (error as Error).message);
    }
    return false;
  }
}

/** Sends to every registered device of the current admins. Returns how many it reached. */
async function notifyAdmins(message: Message) {
  await connectDB();
  const targets = await PushSubscription.find({ admin: { $in: getAdmins() } }).lean();
  const sent = await Promise.all(targets.map((target) => sendPush(target, message)));
  return sent.filter(Boolean).length;
}

/**
 * Sends a notification that must never arrive twice. The record is made first, so of two
 * runs at the same moment only one sends; it is removed again when no device was reached.
 */
export async function notifyOnce(id: string, message: Message) {
  if (!getVapid()) return "undelivered";

  await connectDB();
  try {
    await SentNotification.create({ _id: id });
  } catch (error: any) {
    if (error?.code === 11000) return "already";
    throw error;
  }

  let reached = 0;
  try {
    reached = await notifyAdmins(message);
  } finally {
    if (reached === 0) await SentNotification.deleteOne({ _id: id });
  }
  return reached > 0 ? "sent" : "undelivered";
}

/** Tells the admins about a new enquiry. Never throws. */
export async function notifyNewBooking(id: string, booking: Booking) {
  if (!getVapid()) return;

  try {
    // shown on lock screens, so no phone number, location or personal message
    await notifyAdmins({
      title: "New booking enquiry",
      body: `${booking.name} · ${booking.package}\n${formatDay(booking.date)}`,
      url: `/author/bookings?booking=${id}`,
      tag: `booking-${id}`,
    });
  } catch (error) {
    console.error("Booking notification failed:", error);
  }
}

/** The start of a longer text, cut between two words where possible. */
function preview(text: string) {
  const letters = Array.from(text); // so an emoji is never cut in half
  if (letters.length <= PREVIEW_LENGTH) return text;
  const start = letters.slice(0, PREVIEW_LENGTH).join("");
  return `${start.replace(/\s+\S{0,20}$/, "")}…`;
}

/** Tells the admins that a review waits for approval. Never throws. */
export async function notifyNewTestimonial(id: string) {
  if (!getVapid()) return;

  try {
    await connectDB();
    // read again: it may have been approved or deleted in the meantime
    const review = await Testimonial.findOne({ _id: id, status: "pending" }).lean();
    if (!review) return;

    await notifyOnce(`testimonial:${id}`, {
      title: "New review waiting for approval",
      body: `${review.name}: “${preview(review.quote)}”`,
      url: `/author/testimonials?review=${id}`,
      tag: `testimonial-${id}`,
    });
  } catch (error) {
    console.error("Testimonial notification failed:", error);
  }
}
