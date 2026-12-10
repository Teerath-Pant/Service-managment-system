// import { authClient } from "@shared/lib/auth-client";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import {
  CategoryModal,
  CategoryVisual,
  useActiveCategories,
} from "@/components/user/home-service-page";
import type { SelectedCategory } from "@/components/user/home-service-page";

// The hero shows the first few categories; the rest are in the grid below.
const HERO_LIMIT = 6;

const handleClick = () => {
  document.querySelector("#our-services")?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
};

const stats = [
  { k: "4.8", v: "Average service rating" },
  { k: "10K+", v: "Happy customers" },
  { k: "500+", v: "Verified professionals" },
];

const collage = [
  {
    src: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=700&q=80",
    alt: "Verified AC repair technician servicing an air conditioner",
    cls: "mt-0",
  },
  {
    src: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=700&q=80",
    alt: "Electrician and plumber team at work in a home",
    cls: "mt-10",
  },
  {
    src: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=700&q=80",
    alt: "Home service professional with tools ready for a repair",
    cls: "-mt-10",
  },
  {
    src: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=700&q=80",
    alt: "Verified home service professional",
    cls: "mt-0",
  },
];

export default function HeroBanner() {
  const navigate = useNavigate();
  const { categories, isLoading } = useActiveCategories();
  const heroCategories = categories.slice(0, HERO_LIMIT);
  // Picking a category opens its sub-categories right here, no scrolling.
  const [selectedCategory, setSelectedCategory] =
    useState<SelectedCategory | null>(null);

  // const { data, isPending } = authClient.useSession();
  // const hideBecomePartner = ["partner","admin"].includes(data?.user.role ?? "");

  const handleBecomePartnerClick = () => {
    void navigate({
      to: "/become-partner",
    });
  };

  return (
    <section
      className="relative isolate w-full overflow-hidden bg-linear-to-br from-orange-50 via-white to-slate-50 text-[#1f2937]"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        @keyframes hbm-pop { from { opacity: 0; transform: translateY(20px) scale(.97) } to { opacity: 1; transform: translateY(0) scale(1) } }
        @keyframes hbm-rise { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes hbm-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-14px) } }
        .hbm-pop { animation: hbm-pop .7s cubic-bezier(.2,.8,.2,1) both }
        .hbm-rise { animation: hbm-rise .7s cubic-bezier(.2,.8,.2,1) both }
        .hbm-float { animation: hbm-float 7s ease-in-out infinite }
        .hbm-dots { background-image: radial-gradient(#1f293714 1.2px, transparent 1.2px); background-size: 22px 22px }
        @media (prefers-reduced-motion: reduce) { .hbm-pop, .hbm-rise, .hbm-float { animation: none } }
      `}</style>

      {/* Decorative background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="hbm-dots absolute inset-0 mask-[radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="hbm-float absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#ff8c00]/20 blur-3xl" />
        <div className="hbm-float absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#ff8c00]/10 blur-3xl [animation-delay:-3s]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:py-24">
        {/* ---------------- Left ---------------- */}
        <div className="hbm-rise">
          <h1 className="ps-head text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.75rem]">
            Home services at your{" "}
            <span className="relative inline-block bg-linear-to-r from-[#ff8c00] to-[#e67300] bg-clip-text text-transparent">
              doorstep
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-1.5 w-full rounded-full bg-linear-to-r from-[#ff8c00]/70 to-transparent"
              />
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
            Book verified AC repair, plumbing, electrical and cleaning professionals. See the price before you
            confirm and know exactly who is coming and when.
          </p>

          <div className="relative mt-8 rounded-3xl border border-white/70 bg-white/80 p-5 shadow-xl shadow-orange-900/5 ring-1 ring-slate-200/70 backdrop-blur sm:p-6">
            <span
              aria-hidden="true"
              className="absolute inset-x-8 top-0 h-1 rounded-b-full bg-linear-to-r from-[#ff8c00] via-[#ffb347] to-[#ff8c00]"
            />
            <h2 className="text-lg font-bold">What are you looking for?</h2>
            {isLoading && (
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
                <Loader2 size={16} className="animate-spin" /> Loading services...
              </div>
            )}
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {heroCategories.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(category);
                    }}
                    className="group flex h-full w-full flex-col items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 px-3 py-4 text-center transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:bg-linear-to-b hover:from-orange-50 hover:to-white hover:shadow-lg hover:shadow-orange-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8c00]"
                  >
                    <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white text-[#e67300] shadow-sm ring-1 ring-slate-200 transition duration-300 group-hover:scale-110 group-hover:ring-[#ff8c00] [&_span]:text-2xl">
                      <CategoryVisual category={category} />
                    </span>
                    <span className="text-[13px] font-semibold leading-tight text-slate-800">{category.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            {categories.length > HERO_LIMIT && (
              <button
                type="button"
                onClick={handleClick}
                className="mt-3 text-xs font-bold text-[#b85f00] hover:text-[#8f4800]"
              >
                See all {categories.length} services ↓
              </button>
            )}
          </div>

          <dl className="mt-8 flex flex-wrap items-start gap-y-5 divide-slate-200 sm:divide-x">
            {stats.map((s) => (
              <div key={s.v} className="pr-8 sm:px-8 sm:first:pl-0">
                <dt className="bg-linear-to-b from-[#1f2937] to-slate-600 bg-clip-text text-3xl font-extrabold text-transparent">
                  {s.k}
                </dt>
                <dd className="mt-0.5 text-sm text-slate-500">{s.v}</dd>
              </div>
            ))}
          </dl>

          {
            <p className="mt-6 text-sm text-slate-600">
              Are you a professional?{" "}
              <button
                onClick={handleBecomePartnerClick}
                className="font-bold text-[#b85f00] underline decoration-[#ff8c00]/60 decoration-2 underline-offset-4 transition hover:text-[#8f4800] hover:decoration-[#ff8c00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8c00]"
              >
                Become a Partner
              </button>
            </p>
          }
        </div>

        {/* ---------------- Right: photo collage ---------------- */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-4 -z-10 rotate-3 rounded-[2.5rem] bg-linear-to-br from-[#ff8c00]/25 via-orange-100/40 to-transparent"
          />
          <div className="grid grid-cols-2 gap-3 sm:gap-4" aria-label="Our service professionals at work">
            {collage.map((c, i) => (
              <div
                key={c.src}
                className={`hbm-pop group relative overflow-hidden rounded-3xl bg-slate-100 shadow-xl shadow-slate-900/10 ring-4 ring-white ${c.cls}`}
                style={{ animationDelay: `${0.1 + i * 0.12}s` }}
              >
                <img
                  src={c.src}
                  alt={c.alt}
                  className="h-44 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-60 lg:h-64"
                  loading={i < 2 ? "eager" : "lazy"}
                  onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1f2937]/30 via-transparent to-transparent"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <CategoryModal
        category={selectedCategory}
        onClose={() => {
          setSelectedCategory(null);
        }}
      />
    </section>
  );
}