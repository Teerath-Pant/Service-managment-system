import { Link } from "@tanstack/react-router";
import { Shapes } from "lucide-react";

export function CatalogManagedNotice({ section }: { section: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/80">
        <Shapes className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-base font-bold text-slate-900">
        {section} Managed by Franchise Owner
      </h2>
      <p className="mt-1 max-w-md text-xs font-medium leading-relaxed text-slate-500">
        Categories, sub-categories, service packages, and pricing belong to your
        Franchise Owner and Platform Admin. Staff members can manage bookings,
        partners, customers, support tickets, banners, and coupons.
      </p>
      <Link
        to="/"
        className="mt-5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67e00]"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
