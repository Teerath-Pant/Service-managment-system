import { Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag } from "lucide-react";

const EmptyCart = () => (
  <div className="mx-auto max-w-lg rounded-3xl border border-slate-200/80 bg-white px-6 py-12 sm:px-10 sm:py-14 text-center shadow-sm">
    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/60">
      <ShoppingBag className="h-7 w-7" />
    </div>
    <h2 className="mt-5 text-xl font-extrabold text-slate-900">
      Your cart is empty
    </h2>
    <p className="mt-2 text-sm text-slate-500 leading-relaxed">
      Explore verified home services and add a package to schedule your visit.
    </p>
    <Link
      to="/services-page"
      className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#ff8c00] px-6 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/15 transition hover:bg-orange-600"
    >
      Browse Services
      <ArrowRight className="h-4 w-4" />
    </Link>
  </div>
);

export default EmptyCart;
