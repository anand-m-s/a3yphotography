"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminFetch } from "@/lib/admin-fetch";
import { cn } from "@/lib/utils";

type TestimonialDoc = {
    _id: string;
    name: string;
    quote: string;
    src?: string | null;
    createdAt?: string | null;
    status?: "pending" | "approved"; // missing on older reviews, which are visible
};

export default function TestimonialsAdminPage() {
    const [items, setItems] = useState<TestimonialDoc[]>([]);
    const [loading, setLoading] = useState(true);
    const confirm = useConfirm();

    // a notification opens /author/testimonials?review=<id>
    const [selectedId, setSelectedId] = useState("");
    const selectedRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        setSelectedId(new URLSearchParams(window.location.search).get("review") ?? "");
    }, []);
    useEffect(() => {
        if (loading || !selectedId) return;
        selectedRef.current?.focus({ preventScroll: true });
        selectedRef.current?.scrollIntoView({ block: "center" });
    }, [loading, selectedId]);

    useEffect(() => {
        let mounted = true;
        async function load() {
            setLoading(true);
            try {
                const res = await adminFetch("/api/admin/testimonials", { cache: "no-store" });
                const json = await res.json();
                if (json.success && mounted) setItems(json.data || []);
                if (!json.success) toast.error("Failed to load testimonials");
            } catch (err) {
                console.error(err);
                toast.error("Failed to load testimonials");
            } finally {
                if (mounted) setLoading(false);
            }
        }
        load();
        return () => {
            mounted = false;
        };
    }, []);

    const handleApprove = async (id: string) => {
        try {
            const res = await adminFetch(`/api/admin/testimonials/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "approved" }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                toast.error(json?.message || "Approval failed");
                return;
            }
            setItems((prev) => prev.map((t) => (t._id === id ? { ...t, status: "approved" } : t)));
            toast.success("Approved. It is now on the website.");
        } catch (err) {
            console.error(err);
            toast.error("Approval failed");
        }
    };

    // waiting reviews first, otherwise newest first as the API returns them
    const waiting = items.filter((t) => t.status === "pending");
    const sorted = [...waiting, ...items.filter((t) => t.status !== "pending")];

    const handleDelete = async (id: string) => {
        const ok = await confirm({
            title: "Delete testimonial?",
            description: "This will permanently remove the testimonial and its photo.",
            confirmText: "Delete",
            cancelText: "Cancel",
        });
        if (!ok) return;

        try {
            const res = await adminFetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
            const json = await res.json();
            if (!res.ok || !json.success) {
                toast.error(json?.message || "Delete failed");
                return;
            }
            setItems((prev) => prev.filter((t) => t._id !== id));
            if (json.photoDeleted === false) {
                toast.warning("Deleted, but its photo is still in Cloudinary. Please remove it there.");
            } else {
                toast.success("Deleted");
            }
        } catch (err) {
            console.error(err);
            toast.error("Delete failed");
        }
    };

    return (
        <div className="p-4">
            <h1 className="text-xl font-semibold mb-4">Testimonials</h1>
            {waiting.length > 0 && (
                <p className="mb-4 text-sm text-muted-foreground">
                    {waiting.length} waiting for your approval
                </p>
            )}

            {!loading && selectedId && !items.some((t) => t._id === selectedId) && (
                <p role="status" className="mb-4 text-sm text-muted-foreground">
                    The review you opened no longer exists.
                </p>
            )}

            {loading ? (
                <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-4 p-3 rounded-md bg-muted animate-pulse">
                            <div className="w-12 h-12 rounded-full bg-neutral-200" />
                            <div className="flex-1">
                                <div className="h-4 bg-neutral-200 rounded w-1/2 mb-2" />
                                <div className="h-3 bg-neutral-200 rounded w-3/4" />
                            </div>
                            <div className="w-20 h-8 rounded bg-neutral-200" />
                        </div>
                    ))}
                </div>
            ) : items.length === 0 ? (
                <p className="text-muted-foreground">No testimonials yet.</p>
            ) : (
                <div className="grid gap-3">
                    {sorted.map((t) => (
                        <div
                            key={t._id}
                            ref={t._id === selectedId ? selectedRef : undefined}
                            tabIndex={t._id === selectedId ? -1 : undefined}
                            className={cn(
                                "flex items-start gap-4 p-4 rounded-md border border-border bg-background outline-none",
                                t._id === selectedId && "ring-2 ring-ring"
                            )}
                        >
                            <div className="w-14 h-14 rounded overflow-hidden bg-neutral-100 shrink-0">
                                {t.src ? (
                                    <Image src={t.src} alt={t.name} width={56} height={56} className="object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-sm text-muted-foreground">
                                        {t.name?.[0] ?? "?"}
                                    </div>
                                )}
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="font-medium">
                                            {t.name}
                                            {t.status === "pending" && (
                                                <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-normal text-amber-800 dark:text-amber-300">
                                                    Waiting for approval
                                                </span>
                                            )}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {t.createdAt ? new Date(t.createdAt).toLocaleString() : ""}
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-2 text-sm leading-snug">{t.quote}</p>
                            </div>

                            <div className="flex flex-col gap-2 items-end">
                                {t.status === "pending" && (
                                    <Button size="sm" onClick={() => handleApprove(t._id)} aria-label={`Approve the review of ${t.name}`}>
                                        Approve
                                    </Button>
                                )}
                                <Button size="sm" variant="destructive" onClick={() => handleDelete(t._id)} aria-label={`Delete the review of ${t.name}`}>
                                    Delete
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
