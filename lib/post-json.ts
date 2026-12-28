const GENERIC_ERROR = "Something went wrong. Please try again.";

/** Sends JSON to our own API. Gives back either the answer or a message to show. */
export async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) return { error: (json?.message as string) || GENERIC_ERROR };
  return { data: json };
}
