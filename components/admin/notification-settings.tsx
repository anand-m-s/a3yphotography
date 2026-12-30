"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { adminFetch } from "@/lib/admin-fetch";
import { getThisDevice, isPushSupported, subscribe, unsubscribe } from "@/lib/push-client";

const cardClass = "rounded-2xl border border-border bg-background/80 p-4 shadow-sm sm:p-6";

type Device = { _id: string; device: string; createdAt: string };

async function request(path: string, method: string, body?: unknown) {
  const res = await adminFetch(`/api/admin/push${path}`, {
    method,
    cache: "no-store",
    ...(body !== undefined && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.message);
  return json.data;
}

const isAppleMobile = () =>
  /iPhone|iPad/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Notifications about bookings and reviews: on or off for this device, and a list of all devices. */
export function NotificationSettings() {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [devices, setDevices] = useState<Device[] | null>(null); // null while loading
  const [failed, setFailed] = useState(false);
  const [thisDevice, setThisDevice] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([request("", "GET"), getThisDevice()])
      .then(([data, id]) => {
        setPublicKey(data.publicKey);
        setDevices(data.devices);
        setThisDevice(id);
        setBlocked(isPushSupported() && Notification.permission === "denied");
      })
      .catch((err) => {
        console.error(err);
        setFailed(true);
        toast.error("The notification settings could not be loaded.");
      });
  }, []);

  if (failed) return null;
  if (!devices) {
    return (
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1 basis-64">
            <p className="font-medium">Notifications</p>
            <Skeleton className="my-0.5 h-4 w-80" />
            {/* the text needs a second line on phones */}
            <Skeleton className="mt-1 mb-0.5 h-4 w-40 sm:hidden" />
          </div>
          <Skeleton className="h-9 w-40" />
        </div>
      </div>
    );
  }

  const enabled = devices.some((d) => d._id === thisDevice);

  /** Runs one action at a time and shows what went wrong. */
  const run = (action: () => Promise<void>) => async () => {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      console.error(err);
      toast.error((err as Error).message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const enable = run(async () => {
    // first, because iPhones only allow the question directly after a tap
    const permission = await Notification.requestPermission();
    setBlocked(permission === "denied");
    if (permission !== "granted" || !publicKey) return;

    const saved: Device = await request("", "POST", await subscribe(publicKey));
    setDevices((prev) => [saved, ...(prev ?? []).filter((d) => d._id !== saved._id)]);
    setThisDevice(saved._id);
    toast.success("Notifications are on for this device");
  });

  const remove = (id: string) =>
    run(async () => {
      await request(`/${id}`, "DELETE");
      if (id === thisDevice) await unsubscribe();
      setDevices((prev) => (prev ?? []).filter((d) => d._id !== id));
      toast.success("Notifications are off for that device");
    });

  const sendTest = run(async () => {
    await request(`/${thisDevice}`, "POST");
    toast.success("Test notification sent");
  });

  let status = "Get a message on this device for new enquiries and reviews, and the day before a shoot.";
  if (!publicKey) status = "Not set up yet: the server has no VAPID keys.";
  else if (enabled) status = "On for this device: new enquiries, new reviews, and a reminder the day before a shoot.";
  else if (!isPushSupported()) {
    status = isAppleMobile()
      ? "On iPhone and iPad (iOS 16.4 or later): open this page in Safari, tap Share, then Add to Home Screen. Open the new A3Y Admin app and turn notifications on there."
      : "This browser does not support notifications.";
  } else if (blocked) {
    status = "Blocked for this website. Allow notifications in the settings of your browser or phone, then reload this page.";
  }

  return (
    <section
      aria-labelledby="notifications-title"
      className={cardClass}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1 basis-64">
          <h2 id="notifications-title" className="font-medium">
            Notifications
          </h2>
          <p role="status" className="text-sm text-muted-foreground">
            {status}
          </p>
        </div>
        {enabled ? (
          <Button variant="outline" disabled={busy} onClick={sendTest}>
            Send a test
          </Button>
        ) : (
          publicKey &&
          !blocked &&
          isPushSupported() && (
            <Button disabled={busy} onClick={enable}>
              Enable notifications
            </Button>
          )
        )}
      </div>

      {devices.length > 0 && (
        <ul aria-label="Devices with notifications" className="mt-4 divide-y divide-border border-t border-border">
          {devices.map(({ _id, device, createdAt }) => (
            <li key={_id} className="flex items-center justify-between gap-4 pt-3 pb-3 last:pb-0">
              <p className="min-w-0 text-sm">
                {device}
                {_id === thisDevice && " (this device)"}
                <span className="block text-xs text-muted-foreground">
                  Since {new Date(createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}
                </span>
              </p>
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={remove(_id)}
                aria-label={`Turn off notifications for ${device}${_id === thisDevice ? " (this device)" : ""}`}
              >
                Turn off
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
