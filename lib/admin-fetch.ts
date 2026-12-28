/** fetch for the admin dashboard: sends the admin to login once the session has expired. */
export async function adminFetch(input: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, init);

  if (res.status === 401) {
    window.location.href = "/author/login?message=login-required";
    // stay pending while the browser navigates, so no error toast flashes
    return new Promise<Response>(() => {});
  }

  return res;
}
