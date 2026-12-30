// Shows notifications about bookings and reviews. It is only installed when an admin turns
// notifications on, only covers /author, and does not cache or intercept anything.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data.json();
  } catch {
    // browsers require a notification for every push, so show a general one
  }

  event.waitUntil(
    self.registration.showNotification(message.title || "A3Y Photography", {
      body: message.body || "There is something new in the dashboard.",
      icon: "/icons/icon-192.png",
      tag: message.tag,
      data: { url: message.url },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  // never leave the dashboard, whatever the message says
  let url = new URL(event.notification.data?.url || "/author", self.location.origin);
  if (url.origin !== self.location.origin || !/^\/author(\/|$)/.test(url.pathname)) {
    url = new URL("/author", self.location.origin);
  }

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window" }); // dashboard windows only
      if (windows.length > 0) {
        try {
          const opened = await windows[0].focus();
          await opened.navigate(url.href);
          return;
        } catch {
          // that window cannot be used: open a new one
        }
      }
      await self.clients.openWindow(url.href);
    })()
  );
});
