"use client";

import { useCallback, useEffect, useRef } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const WAIT_MS = 60_000; // long enough to solve a visible challenge

const getApi = () => (window as any).turnstile as TurnstileApi | undefined;

let scriptPromise: Promise<void> | null = null;

function loadScript() {
  if (getApi()) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      scriptPromise = null; // allow another try
      reject(new Error("Turnstile did not load"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Cloudflare Turnstile bot check. Nothing is downloaded until start() is called, and
 * the widget only becomes visible when Cloudflare wants the visitor to click something.
 */
export function useTurnstile(action: string) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const started = useRef(false);
  const token = useRef<string | null>(null);
  const waiting = useRef<((token: string | null) => void)[]>([]);

  const settle = useCallback((value: string | null) => {
    token.current = value;
    waiting.current.splice(0).forEach((resolve) => resolve(value));
  }, []);

  const start = useCallback(async () => {
    if (started.current) return;
    started.current = true;

    try {
      await loadScript();
      const api = getApi();
      const container = containerRef.current;
      if (!api || !container) throw new Error("Turnstile is not available");

      widgetId.current = api.render(container, {
        sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
        action,
        appearance: "interaction-only",
        "before-interactive-callback": () => {
          container.style.marginBottom = "1rem"; // the checkbox is about to be shown
        },
        callback: (value: string) => settle(value),
        "expired-callback": () => {
          token.current = null;
        },
        "error-callback": () => {
          settle(null);
          return true;
        },
      });
    } catch (error) {
      console.error(error);
      started.current = false;
      settle(null);
    }
  }, [action, settle]);

  /** The current token, waiting for the check to finish if needed. Null when it failed. */
  const getToken = useCallback(async () => {
    if (token.current) return token.current;
    void start();

    return new Promise<string | null>((resolve) => {
      const timer = setTimeout(() => resolve(null), WAIT_MS);
      waiting.current.push((value) => {
        clearTimeout(timer);
        resolve(value);
      });
    });
  }, [start]);

  /** Each token works once, so ask for a new one after every submit. */
  const reset = useCallback(() => {
    token.current = null;
    if (widgetId.current) getApi()?.reset(widgetId.current);
  }, []);

  useEffect(
    () => () => {
      if (widgetId.current) getApi()?.remove(widgetId.current);
      widgetId.current = null;
      started.current = false;
    },
    []
  );

  return { containerRef, start, getToken, reset };
}
