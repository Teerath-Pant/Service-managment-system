import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bug, Paintbrush, Sparkles, Wind, Wrench, Zap } from "lucide-react";
import {
  CategoriesGrid,
  CategoryModal,
  useActiveCategories,
} from "@/components/user/home-service-page";
import type { SelectedCategory } from "@/components/user/home-service-page";

const services = [
  {
    title: "AC repair and service",
    text: "If your AC is blowing warm air, leaking water or making a racket, book an AC repair and a technician will find the fault and fix it. We also handle routine AC servicing, gas refilling and installation for split and window units. A service before summer usually keeps the cooling strong and the bills down.",
    icon: Wind,
    tile: "bg-amber-50 text-amber-600 border-amber-200/70",
    accent: "from-amber-400 to-[#ff8c00]",
  },
  {
    title: "Plumber near you",
    text: "Leaking taps, blocked drains, a running toilet, low water pressure: our plumbers deal with the everyday problems and the urgent ones. They do tap repair, leakage repair, pipe fitting and bathroom fittings. If water is coming through the ceiling, choose the earliest slot.",
    icon: Wrench,
    tile: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
    accent: "from-emerald-400 to-teal-500",
  },
  {
    title: "Electrician near you",
    text: "Our electricians install fans, lights and switches, replace faulty sockets and switchboards, and track down wiring problems. If your MCB keeps tripping or a socket smells of burning, switch it off and book an electrician before you use it again.",
    icon: Zap,
    tile: "bg-blue-50 text-blue-600 border-blue-200/70",
    accent: "from-sky-400 to-blue-500",
  },
  {
    title: "Home deep cleaning",
    text: "Deep cleaning gets to the places a daily sweep misses: grease on the kitchen tiles, scale in the bathroom, dust on the fan blades. Book a full home deep clean, or just the kitchen, the bathroom or the sofa. It works well before a festival, after renovation work, or when you move into a new flat.",
    icon: Sparkles,
    tile: "bg-purple-50 text-purple-600 border-purple-200/70",
    accent: "from-violet-400 to-purple-500",
  },
  {
    title: "House painting",
    text: "From one feature wall to a full home, our painters do interior and exterior painting. They cover the furniture, prepare the walls and clean up when they finish. You get the quote before work starts, so the cost doesn't change halfway through.",
    icon: Paintbrush,
    tile: "bg-rose-50 text-rose-600 border-rose-200/70",
    accent: "from-rose-400 to-pink-500",
  },
  {
    title: "Pest control",
    text: "Cockroaches in the kitchen, termites in the woodwork, bed bugs that keep coming back: our pest control professionals treat each one with the right method. Ask about termite treatment early, since the damage spreads before you notice it.",
    icon: Bug,
    tile: "bg-cyan-50 text-cyan-600 border-cyan-200/70",
    accent: "from-cyan-400 to-teal-500",
  },
];

const renderServiceCards = (duplicate: boolean) => (
  <div
    aria-hidden={duplicate}
    className="flex shrink-0 items-stretch gap-5 pr-5"
  >
    {services.map((service) => {
      const ServiceIcon = service.icon;
      return (
        <article
          key={`${duplicate ? "dup" : "main"}-${service.title}`}
          className="group relative w-[290px] sm:w-[340px] shrink-0 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-lg shadow-slate-200/40 transition duration-300 hover:-translate-y-1 hover:border-[#ff8c00]/45 hover:shadow-xl hover:shadow-orange-900/5 flex flex-col"
        >
          <div
            className={`absolute inset-x-0 top-0 h-1 bg-linear-to-r ${service.accent} opacity-85`}
          />
          <div
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${service.tile}`}
          >
            <ServiceIcon className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="mt-5 text-base font-bold text-slate-900">
            {service.title}
          </h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed grow">
            {service.text}
          </p>
        </article>
      );
    })}
  </div>
);

export default function HomeAboutSection() {
  const [selectedCategory, setSelectedCategory] =
    useState<SelectedCategory | null>(null);
  const { categories, isLoading } = useActiveCategories();

  return (
    <>
      <section
        id="our-services"
        className="relative w-full overflow-hidden bg-slate-50 py-16 sm:py-20 scroll-mt-6"
      >
        {/* dot grid, same as the original */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 opacity-50 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* ---- Intro ---- */}
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Home services we provide in{" "}
              <span className="text-[#ff8c00]">Your City</span>
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-500 leading-relaxed">
              Pick a service to see its price and slots available in your area.
            </p>
          </div>

          {/* ---- Auto-sliding Services Marquee (right to left) ---- */}
          <div className="mt-10 relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
            <div className="flex w-max py-3 animate-[hovisu-marquee_42s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
              {renderServiceCards(false)}
              <div className="contents motion-reduce:hidden">
                {renderServiceCards(true)}
              </div>
            </div>
          </div>

          {/* ---- What do you need help with today? (Inside the same section) ---- */}
          <div className="mt-14 pt-12 border-t border-slate-200/80">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                What do you need help with today?
              </h2>
              <p className="mt-3 text-base sm:text-lg text-slate-500">
                Select a service below to view custom pricing and assign
                top-rated experts nearby.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-sm">
              <CategoriesGrid
                variant="light"
                isLoading={isLoading}
                categories={categories}
                onSelect={setSelectedCategory}
              />
            </div>

            {/* ---- Not listed ---- */}
            <p className="mt-10 text-center text-base sm:text-lg text-slate-500 leading-relaxed">
              Can&apos;t find what you need?{" "}
              <Link
                to="/contact-us"
                className="font-semibold text-[#ff8c00] hover:text-orange-600 transition-colors duration-200"
              >
                Tell us the job →
              </Link>{" "}
              and we&apos;ll match you with the right professional.
            </p>
          </div>
        </div>
      </section>

      <CategoryModal
        category={selectedCategory}
        onClose={() => {
          setSelectedCategory(null);
        }}
      />
    </>
  );
}
