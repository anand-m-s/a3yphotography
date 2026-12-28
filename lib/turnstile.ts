const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** Asks Cloudflare whether the visitor passed the bot check. Any doubt counts as "no". */
export async function verifyTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new Error("TURNSTILE_SECRET_KEY is not configured");

  // Cloudflare's public test keys accept every bot, so never allow them on the live site
  if (process.env.VERCEL_ENV === "production" && /^[123]x0{10}/.test(secret)) {
    throw new Error("TURNSTILE_SECRET_KEY is a test key");
  }

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        response: token,
        ...(ip !== "unknown" && { remoteip: ip }),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const result = await res.json();
    return result.success === true;
  } catch (error) {
    console.error("Turnstile check failed:", error);
    return false;
  }
}
