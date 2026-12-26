import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Loader2 } from "lucide-react";
import {
  FadeIn,
  HeroEntrance,
  ScrollCard,
  SplitTextHeading,
} from "@/components/user/motion-primitives";

export const Route = createFileRoute("/_user/html-sitemap")({
  component: HtmlSitemapPage,
  head: () => ({
    meta: [
      { title: "HTML Sitemap & Operating Cities | OdyNow" },
      {
        name: "description",
        content:
          "Browse all operating cities and home service categories available on OdyNow.",
      },
    ],
  }),
});

const SERVICE_CATEGORIES = [
  {
    id: "ac-repair",
    name: "AC & Appliance Care",
    image: "/services/ac-repair-and-service.webp",
    description: "Split & window AC service, gas refill, repair & installation.",
  },
  {
    id: "home-deep-cleaning",
    name: "Home Deep Cleaning",
    image: "/services/home-deep-cleaning.webp",
    description: "Full home, move-in & festival deep sanitization packages.",
  },
  {
    id: "electrician",
    name: "Electrician Services",
    image: "/services/electrician-service.webp",
    description: "Switchboards, fans, wiring faults, lights & MCB checks.",
  },
  {
    id: "plumbing",
    name: "Plumbing & Fittings",
    image: "/services/plumber-service.webp",
    description: "Leak repairs, taps, blockages & bathroom installations.",
  },
  {
    id: "painting",
    name: "Home Painting & Polish",
    image: "/services/house-painting.webp",
    description: "Interior, exterior, wall putty & texture paint quotes.",
  },
  {
    id: "pest-control",
    name: "Pest Protection",
    image: "/services/pest-control.webp",
    description: "Safe cockroach, termite & bed bug control treatments.",
  },
] as const;

function HtmlSitemapPage() {
  const { data, isLoading, isError, refetch } = useQuery(
    rpc.franchises.sitemap.queryOptions(),
  );

  const franchises = data ?? [];
  const stateCount = new Set(
    franchises.map((f) => f.state.trim().toLowerCase()),
  ).size;

  return (
    <div className="min-h-screen bg-[#f6f8ff] text-slate-900">
      {/* Header */}
      <section className="border-b border-blue-100 bg-white">
        <HeroEntrance className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1E37D4]">
                Directory Index
              </p>
              <SplitTextHeading
                as="h1"
                text="OdyNow HTML Sitemap"
                highlightWords={["HTML", "Sitemap"]}
                className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
              />
              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                Browse our active franchise cities and service categories. Pick
                any city below to view available services and pricing.
              </p>
            </div>

            {!isLoading && !isError && franchises.length > 0 && (
              <div className="flex flex-wrap items-center gap-6 border-t border-slate-100 pt-5 text-sm md:border-t-0 md:pt-0">
                <div>
                  <p className="text-2xl font-extrabold tabular-nums text-slate-900">
                    {franchises.length}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {franchises.length === 1 ? "Franchise" : "Franchises"}
                  </p>
                </div>
                <span className="h-8 w-px bg-slate-200" aria-hidden="true" />
                <div>
                  <p className="text-2xl font-extrabold tabular-nums text-[#1E37D4]">
                    {stateCount}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {stateCount === 1 ? "State" : "States"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </HeroEntrance>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Operating Cities */}
        <FadeIn>
          <div className="border-b border-blue-100 pb-5">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Operating Cities
              {!isLoading && !isError ? ` (${franchises.length})` : ""}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Active franchise locations offering doorstep maintenance &amp;
              home services.
            </p>
          </div>

          {isLoading && (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#2B49F8]" />
              Loading franchise cities...
            </div>
          )}

          {isError && (
            <div className="mt-6 rounded-xl border border-rose-200 bg-white px-6 py-12 text-center">
              <p className="text-sm font-semibold text-slate-800">
                Could not load operating cities right now.
              </p>
              <button
                type="button"
                onClick={() => {
                  void refetch();
                }}
                className="mt-3 text-xs font-semibold text-[#1E37D4] hover:underline cursor-pointer"
              >
                Try again
              </button>
            </div>
          )}

          {!isLoading && !isError && franchises.length === 0 && (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No active franchise cities available yet.
              </p>
            </div>
          )}

          {!isLoading && !isError && franchises.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {franchises.map((franchise, index) => (
                <ScrollCard
                  key={franchise.id}
                  variant="pop"
                  delay={(index % 4) * 0.06}
                  className="h-full"
                >
                  <Link
                    to="/services-page"
                    hash="all-services"
                    className="group flex h-full flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 transition-colors hover:border-[#2B49F8]/70 hover:bg-[#f4f7ff]"
                  >
                    <div>
                      <h3 className="text-[15px] font-bold text-slate-900 group-hover:text-[#1E37D4]">
                        {franchise.city}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {franchise.state}
                      </p>
                      {franchise.service !== null && (
                        <p className="mt-2.5 text-xs leading-5 text-slate-600">
                          {franchise.service.name}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                      <span className="truncate text-slate-400">
                        {franchise.postalCodes.length > 0
                          ? `PIN ${franchise.postalCodes.join(", ")}`
                          : franchise.name}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#1E37D4]">
                        Services
                        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </ScrollCard>
              ))}
            </div>
          )}
        </FadeIn>

        {/* Home Service Categories */}
        <FadeIn delay={0.08} className="border-t border-blue-100 pt-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Service Categories
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Browse core home maintenance and repair services.
              </p>
            </div>
            <Link
              to="/services-page"
              hash="all-services"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E37D4] hover:underline"
            >
              View all services
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 overflow-x-clip">
            {SERVICE_CATEGORIES.map((service, index) => (
              <ScrollCard
                key={service.id}
                variant="slide-right"
                delay={(index % 3) * 0.08}
              >
                <Link
                  to="/services-page"
                  hash="all-services"
                  className="group flex items-center gap-3.5 rounded-xl border border-slate-200/90 bg-white p-3 transition-colors hover:border-[#2B49F8]/70 hover:bg-[#f4f7ff]"
                >
                  <img
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-[#1E37D4]">
                      {service.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                      {service.description}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-[#1E37D4]" />
                </Link>
              </ScrollCard>
            ))}
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
