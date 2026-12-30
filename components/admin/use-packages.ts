"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminRequest } from "@/lib/admin-fetch";
import type { Package, PackageInput } from "@/lib/packages";

const API = "/api/admin/packages";

/** All packages (null while loading) and everything the admin can do with them. */
export function usePackages() {
  const [packages, setPackages] = useState<Package[] | null>(null);
  const [failed, setFailed] = useState(false);
  const moving = useRef(false);
  const confirm = useConfirm();

  useEffect(() => {
    adminRequest<Package[]>(API, "GET").then((data) => {
      if (data) setPackages(data);
      else setFailed(true);
    });
  }, []);

  const replace = (updated: Package) =>
    setPackages((prev) => prev && prev.map((p) => (p._id === updated._id ? updated : p)));

  return {
    packages,
    failed,

    async add(input: PackageInput) {
      const created = await adminRequest<Package>(API, "POST", input);
      if (!created) return false;
      setPackages((prev) => [...(prev ?? []), created]);
      toast.success("Package added");
      return true;
    },

    async update(id: string, input: PackageInput) {
      const updated = await adminRequest<Package>(`${API}/${id}`, "PUT", input);
      if (!updated) return false;
      replace(updated);
      toast.success("Package updated");
      return true;
    },

    async toggle({ _id, active }: Package) {
      const updated = await adminRequest<Package>(`${API}/${_id}`, "PUT", { active: !active });
      if (!updated) return;
      replace(updated);
      toast.success(
        `${updated.title} is ${updated.active ? "now on the website" : "hidden from the website"}`
      );
    },

    /** Moves a package one place: -1 is up, 1 is down. */
    async move(index: number, step: -1 | 1) {
      const target = index + step;
      if (!packages || moving.current || !packages[target]) return;

      const next = [...packages];
      [next[index], next[target]] = [next[target], next[index]];

      moving.current = true; // one move at a time, so they are stored in the right order
      setPackages(next);
      const ok = await adminRequest(API, "PUT", { ids: next.map((p) => p._id) });
      if (!ok) setPackages(packages);
      moving.current = false;
    },

    async remove(pkg: Package) {
      const ok = await confirm({
        title: "Delete this package?",
        description: `This permanently removes ${pkg.title} from the website and the booking form. Existing bookings keep its name. To take it off the website for a while, hide it instead.`,
        confirmText: "Delete",
        cancelText: "Cancel",
      });
      if (!ok || !(await adminRequest(`${API}/${pkg._id}`, "DELETE"))) return;
      setPackages((prev) => prev && prev.filter((p) => p._id !== pkg._id));
      toast.success("Package deleted");
    },
  };
}
