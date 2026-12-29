"use client";

import { useEffect, useState } from "react";
import { useRouter, } from "next/navigation";
import { toast } from "sonner";

/** The dashboard page that was asked for before the login; never another website. */
function getDestination() {
  const from = new URLSearchParams(window.location.search).get("from") ?? "";
  const url = URL.canParse(from, window.location.origin) && new URL(from, window.location.origin);
  return url && url.origin === window.location.origin && url.pathname.startsWith("/author/")
    ? url.pathname + url.search
    : "/author";
}

export default function AuthorLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();


  useEffect(() => {
    if (typeof window === "undefined") return;

    const search = window.location.search;
    if (!search) return;

    const params = new URLSearchParams(search);

    if (params.get("message") === "login-required") {
      setTimeout(() => {
        toast.error("Please login");
      }, 50);
    }
  }, []);

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   setError("");
  //   try {
  //     const res = await fetch("/api/admin/login", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ username, password }),
  //       cache: "no-store",
  //     });
  //     const json = await res.json();

  //     console.log(res)
  //     if (res.ok && json.success) {
  //       // router.refresh();
  //       // router.replace("/author");
  //       router.refresh();               // revalidate server components

  //       await new Promise((r) => setTimeout(r, 100));
  //       router.replace("/author");
  //       toast.success("login success")
  //     } else {
  //       setError(json.message || "Login failed");
  //     }
  //   } catch (err) {
  //     setError("Network error");
  //   } finally {
  //     setLoading(false);
  //   }
  // };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        cache: "no-store",
      });

      const json = await res.json();

      if (res.ok && json.success) {
        

        // Wait for cookie to settle
        await new Promise((resolve) => setTimeout(resolve, 100));

        // FORCE real reload to solve production issue
        window.location.href = getDestination();
        return;
      }

      setError(json.message || "Login failed");
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };


  return (

    <div className="min-h-screen flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md p-6 rounded-md border border-border bg-white/60 dark:bg-neutral-900/70 backdrop-blur-sm transition-colors"
      >
        <h1 className="text-xl font-semibold mb-4 text-black dark:text-white">Admin Login</h1>

        {error && <p role="alert" className="text-sm text-rose-600 mb-2">{error}</p>}

        <div className="mb-3">
          <label htmlFor="username" className="block text-sm mb-1 text-neutral-700 dark:text-neutral-300">Username</label>
          <input
            id="username"
            autoComplete="username"
            className="w-full rounded-md border border-input px-3 py-2 bg-white/0 dark:bg-transparent text-black dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-accent transition"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="username"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="password" className="block text-sm mb-1 text-neutral-700 dark:text-neutral-300">Password</label>
          <input
            id="password"
            autoComplete="current-password"
            type="password"
            className="w-full rounded-md border border-input px-3 py-2 bg-white/0 dark:bg-transparent text-black dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-accent transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="password"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2 rounded-md inline-flex items-center justify-center gap-2 text-sm font-medium
                 bg-black text-white hover:bg-neutral-900
                 dark:bg-white dark:text-black dark:hover:bg-neutral-200
                 disabled:opacity-60 disabled:cursor-not-allowed transition"
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>

  );
}
