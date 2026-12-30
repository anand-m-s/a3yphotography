"use client";

import { useEffect, useState } from "react";

/**
 * The server already sends every visitor to the right page (see proxy.ts). This covers the
 * pages it never gets to see, because the browser brings them back from its own memory: with
 * the Back button after a logout, for example.
 */
export function useSessionGuard(onLoginPage: boolean) {
  const [hidden, setHidden] = useState(false); // the dashboard, until the login is certain

  useEffect(() => {
    let current = true;

    fetch("/api/admin/session", { cache: "no-store" })
      .then((res) => res.json())
      .then(({ authenticated }) => {
        if (!current || typeof authenticated !== "boolean") return;
        if (authenticated === onLoginPage) {
          window.location.replace(onLoginPage ? "/author" : "/author/login");
        } else {
          setHidden(false);
        }
      })
      .catch((err) => console.error("Session check failed:", err));

    return () => {
      current = false;
    };
  }, [onLoginPage]);

  // a complete page restored from the back-forward cache: load it again
  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      setHidden(true);
      window.location.reload();
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  return { hidden, hide: () => setHidden(true) };
}
