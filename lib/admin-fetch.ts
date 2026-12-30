import { toast } from "sonner";

/** fetch for the admin dashboard: sends the admin to login once the session has expired. */
export async function adminFetch(input: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, init);

  if (res.status === 401) {
    // replace: the Back button should not lead to a dashboard page that needs a login
    window.location.replace("/author/login?message=login-required");
    // stay pending while the browser navigates, so no error toast flashes
    return new Promise<Response>(() => {});
  }

  return res;
}

/** Talks to an admin API. Shows the message and returns null when something went wrong. */
export async function adminRequest<T>(
  url: string,
  method: string,
  body?: unknown
): Promise<T | null> {
  try {
    const res = await adminFetch(url, {
      method,
      cache: "no-store",
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
    const json = await res.json();
    if (res.ok && json.success) return json.data ?? true;
    toast.error(json.message || "Something went wrong. Please try again.");
  } catch (err) {
    console.error(err);
    toast.error("Something went wrong. Please try again.");
  }
  return null;
}
