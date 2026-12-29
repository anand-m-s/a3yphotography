import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "Dashboard | A3Y Photography",
  robots: { index: false, follow: false },
  // Added to a Home Screen from here, the app opens on the dashboard. iPhones need this,
  // because they do not show the shortcut from the manifest of the website.
  manifest: "/admin-manifest.json",
  appleWebApp: { title: "A3Y Admin" },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
  // return <div>

  //   {children};
  // </div>
}
