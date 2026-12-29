"use client";

// Everything the dashboard does with the browser's own push subscription.

const SCOPE = "/author";

export const isPushSupported = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const toBytes = (base64url: string) =>
  Uint8Array.from(atob(base64url.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

const isSameKey = (key: ArrayBuffer | null, expected: Uint8Array) =>
  !!key && new Uint8Array(key).join() === expected.join();

async function getSubscription() {
  if (!isPushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration(SCOPE);
  return (await registration?.pushManager.getSubscription()) ?? null;
}

/** The id under which the server stores this browser: the SHA-256 of its endpoint. */
async function getId(subscription: PushSubscription) {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(subscription.endpoint)
  );
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function getThisDevice() {
  const subscription = await getSubscription();
  return subscription ? getId(subscription) : "";
}

/** Subscribes this browser. The admin must have allowed notifications already. */
export async function subscribe(publicKey: string) {
  await navigator.serviceWorker.register("/sw.js", { scope: SCOPE, updateViaCache: "none" });
  const { pushManager } = await navigator.serviceWorker.ready;

  const key = toBytes(publicKey);
  const existing = await pushManager.getSubscription();
  // made with an older key of the website: the browser needs a new one
  if (existing && !isSameKey(existing.options.applicationServerKey, key)) await existing.unsubscribe();

  return pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
}

/** Ends the subscription in this browser. The push service then refuses further messages. */
export async function unsubscribe() {
  await (await getSubscription())?.unsubscribe();
}

/** On logout: this device gets no more notifications. Never keeps the admin from logging out. */
export async function forgetThisDevice() {
  const forget = async () => {
    const id = await getThisDevice();
    if (!id) return;
    await Promise.all([
      unsubscribe(),
      // not possible when the session has expired; the server then notices at the next message
      fetch(`/api/admin/push/${id}`, { method: "DELETE" }),
    ]);
  };
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, 4000));
  await Promise.race([forget(), timeout]).catch((err) => console.error(err));
}
