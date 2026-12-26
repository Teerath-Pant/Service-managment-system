import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@shared/components/ui/alert-dialog";
import { authClient } from "@shared/lib/auth-client";
import { partnerUrl } from "@shared/lib/urls";
import { useNavigate } from "@tanstack/react-router";
import { Briefcase } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { toast } from "sonner";
import { SplitTextHeading } from "@/components/user/motion-primitives";

const partnerSignupUrl = `${partnerUrl}/signup`;

const stats = [
  { k: "4.8", v: "Average rating of service" },
  { k: "10K+", v: "satisfied clients" },
  { k: "500+", v: "verified professionals" },
];

const collage = [
  {
    src: "/hero/h1.webp",
    alt: "Verified AC repair technician servicing an air conditioner",
    cls: "mt-0",
  },
  {
    src: "/hero/h2.webp",
    alt: "Electrician and plumber team at work in a home",
    cls: "mt-0 sm:mt-10",
  },
  {
    src: "/hero/h3.webp",
    alt: "Home service professional with tools ready for a repair",
    cls: "mt-0 sm:-mt-10",
  },
  {
    src: "/hero/h4.webp",
    alt: "Verified home service professional",
    cls: "mt-0",
  },
];

export default function HeroBanner() {
  const navigate = useNavigate();
  const [signOutPromptOpen, setSignOutPromptOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [heroVisible, setHeroVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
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
            setHeroVisible(true);
          });
          if (isMobile) {
            observer.disconnect();
          }
        } else if (!isMobile) {
          cancelAnimationFrame(rafId);
          setHeroVisible(false);
        }
      },
      { threshold: 0, rootMargin: "0px" }
    );

    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const revealStyle = (delay: number, y = 24, withScale = false): CSSProperties => ({
    opacity: heroVisible ? 1 : 0,
    transform: heroVisible
      ? "translateY(0px) scale(1)"
      : `translateY(${y}px)${withScale ? " scale(0.97)" : ""}`,
    transition: heroVisible
      ? `transform 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, opacity 0.6s ease ${delay}s`
      : "transform 0.2s ease-out 0s, opacity 0.2s ease-out 0s",
    willChange: "transform, opacity",
  });

  const popCardStyle = (index: number): CSSProperties => {
    const delay = 0.14 + index * 0.16;
    return {
      opacity: heroVisible ? 1 : 0,
      transform: heroVisible
        ? "translateY(0px) scale(1)"
        : "translateY(28px) scale(0.76)",
      transition: heroVisible
        ? `transform 0.72s cubic-bezier(0.34, 1.35, 0.64, 1) ${delay}s, opacity 0.45s ease ${delay}s`
        : "transform 0.2s ease-out 0s, opacity 0.2s ease-out 0s",
      willChange: "transform, opacity",
    };
  };

  // Signed out: go register. Signed in: straight to the services list.
  const handleStartClick = async () => {
    const session = await authClient.getSession();
    await navigate({ to: session.data ? "/services-page" : "/signup" });
  };

  // Partner accounts are separate from customer accounts, so a signed-in
  // customer is asked to sign out first. The partner app has its own signup.
  const handleBecomePartnerClick = async () => {
    const session = await authClient.getSession();
    if (session.data) {
      setSignOutPromptOpen(true);
      return;
    }
    window.location.assign(partnerSignupUrl);
  };

  const confirmSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      window.location.assign(partnerSignupUrl);
    } catch {
      setSigningOut(false);
      toast.error("Could not sign you out. Please try again.");
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative isolate w-full overflow-hidden bg-linear-to-br from-blue-50 via-white to-slate-50 text-[#1f2937]"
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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="hbm-dots absolute inset-0 mask-[radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="hbm-float absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#2B49F8]/20 blur-3xl" />
        <div className="hbm-float absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#FC7A1B]/12 blur-3xl [animation-delay:-3s]" />
      </div>

      <div className="mx-auto grid max-w-375 items-center gap-14 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:py-24">
        {/* ---------------- Left ---------------- */}
        <div>
          <SplitTextHeading
            as="h1"
            text="Home Services in Rudrapur, Price Shown Before Booking"
            highlightWords={["Rudrapur,", "Price", "Shown"]}
            className="ps-head text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.75rem]"
          />
          <p
            style={revealStyle(0.24, 22)}
            className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg"
          >
            Book verified AC technician, plumber, electrician or cleaning team
            in few taps. You’ll know the price and who is coming before anyone
            rings your bell.
          </p>

          {/* ---------------- Intro under hero ---------------- */}
          <div
            style={revealStyle(0.38, 28, true)}
            className="relative rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-slate-200/70 backdrop-blur sm:p-8 my-8"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-8 top-0 h-1 rounded-b-full bg-linear-to-r from-[#2B49F8] via-[#FC7A1B] to-[#2B49F8]"
            />
            <p className="text-lg font-bold leading-snug sm:text-xl">
              “A dripping tap or AC that doesn’t cool should not cost you a day
              of phone calls.”
            </p>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Book trusted home services online in Rudrapur. Pick a job. See the
              price. Pick a time and a verified professional comes to your door.
              Need a plumber or electrician in your area today? When you book,
              check for a same day slot.
            </p>
          </div>

          <div
            style={revealStyle(0.5, 22)}
            className="mt-6 flex max-w-sm flex-col gap-4 sm:max-w-none sm:flex-row sm:items-center sm:justify-start"
          >
            <button
              onClick={() => {
                void handleStartClick();
              }}
              className="inline-flex w-full items-center justify-center rounded-full bg-linear-to-r from-[#2B49F8] to-[#1E37D4] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B49F8] sm:w-auto"
            >
              Book a Service
            </button>

            <button
              onClick={() => {
                void handleStartClick();
              }}
              className="inline-flex w-full items-center justify-center rounded-full border border-[#2B49F8] bg-white px-7 py-3.5 text-sm font-bold text-[#1E37D4] transition duration-300 hover:-translate-y-0.5 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B49F8] sm:w-auto"
            >
              Find a Pro in Your Area
            </button>
          </div>

          <dl
            style={revealStyle(0.62, 18)}
            className="mt-8 flex flex-wrap items-start gap-y-5 divide-slate-200 sm:divide-x"
          >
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
            <p
              style={revealStyle(0.72, 16)}
              className="mt-6 text-sm text-slate-600"
            >
              Are you a pro?{" "}
              <button
                onClick={() => {
                  void handleBecomePartnerClick();
                }}
                className="font-bold text-[#1E37D4] underline decoration-[#FC7A1B]/70 decoration-2 underline-offset-4 transition hover:text-[#162B9E] hover:decoration-[#FC7A1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B49F8]"
              >
                Partner up
              </button>
            </p>
          }
        </div>

        {/* ---------------- Right: photo collage ---------------- */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-4 -z-10 rotate-3 rounded-[2.5rem] bg-linear-to-br from-[#2B49F8]/25 via-blue-100/40 to-transparent"
          />
          <div
            className="grid grid-cols-2 items-start gap-3 sm:gap-4"
            aria-label="Our service professionals at work"
          >
            {collage.map((c, i) => (
              <div
                key={c.src}
                style={popCardStyle(i)}
                className={`group relative overflow-hidden rounded-3xl bg-slate-100 shadow-xl shadow-slate-900/10 ring-4 ring-white ${c.cls}`}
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
      <AlertDialog
        open={signOutPromptOpen}
        onOpenChange={(open) => {
          if (!signingOut) {
            setSignOutPromptOpen(open);
          }
        }}
      >
        <AlertDialogContent className="bg-white rounded-2xl p-6 ring-slate-100 shadow-xl sm:max-w-md">
          <AlertDialogHeader className="sm:place-items-start sm:text-left">
            <div className="mb-1 inline-flex size-11 items-center justify-center rounded-xl bg-blue-50">
              <Briefcase className="text-[#2B49F8]" size={22} />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-slate-900">
              Sign out to become a partner?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-slate-500">
              You are signed in as a customer. A partner account is a separate,
              new account, so you will be signed out and taken to the partner
              registration page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="-mx-6 -mb-6 mt-2 rounded-b-2xl border-slate-100 bg-slate-50/70 px-6 py-4">
            <button
              type="button"
              onClick={() => {
                setSignOutPromptOpen(false);
              }}
              disabled={signingOut}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              No, stay signed in
            </button>
            <button
              type="button"
              onClick={() => {
                void confirmSignOut();
              }}
              disabled={signingOut}
              className="rounded-xl bg-[#2B49F8] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/10 transition hover:bg-[#1E37D4] active:scale-[0.98] disabled:opacity-50"
            >
              {signingOut ? "Signing out..." : "Yes, sign out"}
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
