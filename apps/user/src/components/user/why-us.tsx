import { useNavigate } from "@tanstack/react-router";
import { authClient } from "@shared/lib/auth-client";
import { ArrowRight, CheckCircle2, Clock3, ShieldCheck, Tag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  FadeIn,
  SplitTextHeading,
  StaggerGroup,
  StaggerItem,
} from "@/components/user/motion-primitives";

/* ---------- Small icon helper ---------- */
function Icon({ d, className = "size-6" }: { d: string; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

const ICONS = {
  tag: "M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3ZM6 6h.008v.008H6V6Z",
  shield:
    "M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z",
  clock: "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  check: "M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
};

const reasons = [
  {
    title: "You see the price first",
    benefit: "No surprise charges at the door",
    text: "Every service shows its price before you confirm. The technician won't quote a new number at your door.",
    icon: ICONS.tag,
    tile: "bg-amber-50 text-amber-600",
    number: "01",
  },
  {
    title: "You know who is coming",
    benefit: "Verified before every booking",
    text: "Every professional on OdyNow is verified before they take a booking. You see their name before the visit, and we keep a record of who did the work.",
    icon: ICONS.shield,
    tile: "bg-emerald-50 text-emerald-600",
    number: "02",
  },
  {
    title: "Same-day when it's urgent",
    benefit: "Pick the earliest slot available",
    text: "Book a same-day slot for a burst pipe or a dead AC. For anything that can wait, pick a time that suits you.",
    icon: ICONS.clock,
    tile: "bg-blue-50 text-blue-600",
    number: "03",
  },
  {
    title: "Your reservation is on schedule",
    benefit: "Follow every job until it is paid",
    text: "You can track every job from request to final payment so you do not have to chase anyone for an update.",
    icon: ICONS.check,
    tile: "bg-purple-50 text-purple-600",
    number: "04",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose your service",
    text: "Pick the service you need and see the price.",
    icon: Tag,
  },
  {
    number: "02",
    title: "Pick a convenient time",
    text: "Choose a date and time that is convenient for you.",
    icon: Clock3,
  },
  {
    number: "03",
    title: "Relax, we've got it",
    text: "A verified pro arrives and takes care of it, and you can follow it in your bookings until it’s paid and closed.",
    icon: ShieldCheck,
  },
];

export default function WhyHovisuSection() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const diffRef = useRef<HTMLDivElement | null>(null);
  const [diffVisible, setDiffVisible] = useState(false);

  useEffect(() => {
    const el = diffRef.current;
    if (!el) {
      return;
    }

    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        if (entry.isIntersecting) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            setDiffVisible(true);
          });
          if (isMobile) {
            observer.disconnect();
          }
        } else if (!isMobile) {
          cancelAnimationFrame(rafId);
          setDiffVisible(false);
        }
      },
      {
        threshold: 0,
        rootMargin: isMobile ? "0px 0px -8% 0px" : "-10% 0px -10% 0px",
      }
    );

    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const diffReveal = (delay: number, y = 24): CSSProperties => ({
    opacity: diffVisible ? 1 : 0,
    transform: diffVisible ? "translateY(0px)" : `translateY(${y}px)`,
    transition: diffVisible
      ? `transform 0.72s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, opacity 0.6s ease ${delay}s`
      : "transform 0.2s ease-out 0s, opacity 0.2s ease-out 0s",
    willChange: "transform, opacity",
  });

  const queueCardStyle = (index: number): CSSProperties => {
    const delay = 0.16 + index * 0.15;
    return {
      opacity: diffVisible ? 1 : 0,
      transform: diffVisible ? "translateX(0px)" : "translateX(64px)",
      transition: diffVisible
        ? `transform 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, opacity 0.55s ease ${delay}s`
        : "transform 0.2s ease-out 0s, opacity 0.2s ease-out 0s",
      willChange: "transform, opacity",
    };
  };

  // Signed-out visitors go to customer registration; signed-in ones to services.
  const handleBookClick = () => {
    if (session === null) {
      void navigate({ to: "/signup" });
      return;
    }

    document.querySelector("#our-services")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section
      id="why-OdyNow"
      className="relative isolate w-full overflow-hidden bg-[#f6f8ff] py-20 sm:py-24 lg:py-28"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: "radial-gradient(#93b4ff 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage: "linear-gradient(to bottom, black, transparent 85%)",
          }}
        />

        <div className="absolute -left-48 top-10 size-112.5 rounded-full bg-blue-100/70 blur-[120px]" />
        <div className="absolute -right-48 bottom-0 size-125 rounded-full bg-amber-100/70 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-375 px-5 sm:px-8 lg:px-12">
        <div ref={diffRef}>
        {/* WHY OdyNow INTRO */}
        <div className=" max-w-4xl ">
          <div
            style={diffReveal(0, 18)}
            className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-2 shadow-sm"
          >
            <span className="size-2 rounded-full bg-[#FC7A1B]" />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#1E37D4] sm:text-sm">
              The OdyNow difference
            </span>
          </div>

          <SplitTextHeading
            as="h2"
            text="A better way to take care of your home."
            highlightWords={["home."]}
            className="mt-6 text-3xl font-extrabold leading-[1.14] tracking-[-0.045em] text-slate-950 sm:text-4xl lg:text-5xl"
          />

          <p
            style={diffReveal(0.26, 22)}
            className=" mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg"
          >
            Why people in Rudrapur book home services with OdyNow. From
            transparent pricing to verified professionals, we make every booking
            simpler and more convenient.
          </p>
        </div>

        {/* REASONS GRID */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {reasons.map((reason, index) => (
            <div key={reason.title} style={queueCardStyle(index)} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-[0_8px_30px_-20px_rgba(15,23,42,0.2)] transition duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_22px_45px_-25px_rgba(43,73,248,0.18)] sm:p-7">
                <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-[#2B49F8] to-[#FC7A1B] transition-transform duration-300 group-hover:scale-x-100" />

                <div className="flex items-start justify-between">
                  <div
                    className={`flex size-14 items-center justify-center rounded-2xl ${reason.tile} transition duration-300 group-hover:scale-105`}
                  >
                    <Icon d={reason.icon} className="size-7" />
                  </div>

                  <span className="text-sm font-bold tracking-widest text-slate-300 transition-colors group-hover:text-blue-400">
                    {reason.number}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold leading-snug tracking-tight text-slate-900 sm:text-xl">
                  {reason.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-slate-500 sm:text-[15px]">
                  {reason.text}
                </p>

                <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="size-4" />
                  {reason.benefit}
                </div>
              </article>
            </div>
          ))}
        </div>

        {/* BOOKING CTA */}
        <div style={diffReveal(0.78, 20)} className="mt-10 flex justify-center">
          <button
            onClick={handleBookClick}
            className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#2B49F8] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition duration-300 hover:-translate-y-1 hover:bg-[#1E37D4] hover:shadow-xl hover:shadow-blue-700/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
          >
            See rates &amp; book
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
        </div>

        {/* HOW BOOKING WORKS */}
        <div className="mt-24 border-t border-blue-200/70 pt-16 sm:mt-28 sm:pt-20">
          {/* Section heading + description + CTA */}
          <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-2 shadow-sm">
                <span className="size-2 rounded-full bg-[#FC7A1B]" />
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#1E37D4] sm:text-sm">
                  Simple from start to finish
                </span>
              </div>

              <SplitTextHeading
                as="h2"
                text="How to book home services in OdyNow?"
                highlightWords={["OdyNow?"]}
                className="mt-6 text-3xl font-extrabold leading-[1.14] tracking-[-0.045em] text-slate-950 sm:text-4xl lg:text-5xl"
              />
            </div>

            <div className="lg:pt-10">
              <p className="max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                Getting help around your home doesn't need to be complicated.
                Three simple steps are all it takes.
              </p>

              <button
                onClick={handleBookClick}
                className="group mt-6 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#2B49F8] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition duration-300 hover:-translate-y-1 hover:bg-[#1E37D4] hover:shadow-xl hover:shadow-blue-700/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
              >
                Book a service
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          {/* Steps */}
          <StaggerGroup className="relative mt-14 grid gap-5 lg:grid-cols-3 lg:gap-6">
            <div
              aria-hidden="true"
              className="absolute left-[17%] right-[17%] top-10 hidden border-t-2 border-dashed border-blue-200 lg:block"
            />

            {steps.map((step, index) => {
              const StepIcon = step.icon;

              return (
                <StaggerItem key={step.number}>
                  <article className="group relative h-full rounded-[24px] border border-slate-200/80 bg-white p-7 shadow-[0_8px_30px_-20px_rgba(15,23,42,0.2)] transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_20px_40px_-25px_rgba(43,73,248,0.18)] sm:p-8">
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex size-16 items-center justify-center rounded-2xl bg-blue-50 text-[#2B49F8] ring-1 ring-blue-100 transition duration-300 group-hover:bg-[#2B49F8] group-hover:text-white">
                        <StepIcon className="size-7" strokeWidth={1.8} />
                      </div>

                      <span className="text-3xl font-extrabold tracking-tight text-blue-100 transition-colors group-hover:text-blue-200">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-7 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                      {step.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
                      {step.text}
                    </p>

                    {index < steps.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="absolute -bottom-3 left-1/2 z-20 hidden size-6 -translate-x-1/2 rotate-45 border-b border-r border-slate-200 bg-white lg:block"
                      />
                    )}
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>


{/* FOR SERVICE BUSINESSES */}
<FadeIn className="relative mt-24 overflow-hidden rounded-[30px] border border-blue-200/70 bg-white shadow-[0_20px_60px_-30px_rgba(43,73,248,0.18)]">
  {/* Decorative background */}
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 overflow-hidden"
  >
    <div className="absolute -right-24 -top-32 size-96 rounded-full bg-blue-100/70 blur-[90px]" />
    <div className="absolute -bottom-40 -left-20 size-80 rounded-full bg-amber-100/70 blur-[90px]" />
    <div
      className="absolute inset-0 opacity-30"
      style={{
        backgroundImage:
          "radial-gradient(#93b4ff 1px, transparent 1px)",
        backgroundSize: "25px 25px",
      }}
    />
  </div>

  <div className="relative grid items-center gap-10 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:px-14 lg:py-16">
    {/* Left content */}
    <div>
      <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2">
        <span className="size-2 rounded-full bg-[#FC7A1B]" />
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#1E37D4] sm:text-sm">
          For service businesses
        </span>
      </div>

      <SplitTextHeading
        as="h2"
        text="Run a home service business? Grow it with OdyNow."
        highlightWords={["Grow", "it", "with", "OdyNow."]}
        className="mt-6 text-3xl font-extrabold leading-[1.14] tracking-[-0.045em] text-slate-950 sm:text-4xl lg:text-5xl"
      />

      <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
        If you're an AC technician, plumber, electrician, cleaning
        company or painting contractor in Rudrapur, OdyNow sends you
        bookings from customers nearby. Our field service management
        tools keep every job, technician and payment in one place,
        so you can stop running the business out of a phone and a
        notebook. It works whether you manage a few professionals
        or a growing team.
      </p>

      {/* CTA buttons */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row">
        <button
          onClick={() => {
            void navigate({ to: "/become-partner" });
          }}
          className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#2B49F8] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition duration-300 hover:-translate-y-1 hover:bg-[#1E37D4] hover:shadow-xl hover:shadow-blue-700/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Become a Partner
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </button>

        <button
          onClick={() => {
            void navigate({ to: "/contact-us" });
          }}
          className="group inline-flex items-center justify-center gap-3 rounded-full border border-blue-200 bg-white px-7 py-4 text-sm font-bold text-[#1E37D4] transition duration-300 hover:-translate-y-1 hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Talk to Our Team
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>

    {/* Right visual panel */}
    <div className="relative mx-auto w-full max-w-4xl aspect-10/9">
            <img src="/about.png" alt="Illustration of a home with its AC unit" className="w-full h-full object-contain" />
          </div>
  </div>
</FadeIn>

      </div>
    </section>
  );
}
