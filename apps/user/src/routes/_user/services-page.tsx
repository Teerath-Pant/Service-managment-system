import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Home,
  Wrench,
  Refrigerator,
  Sparkles,
  Paintbrush,
  Scissors,
  CalendarCheck,
  ShieldCheck,
  Hammer,
  Sofa,
  Zap,
  ChevronRight,
  Star,
  Headphones,
} from "lucide-react";

export const Route = createFileRoute("/_user/services-page")({
  component: ServicesPage,
  head: () => ({
    meta: [
      {
        title: "Home Services | Appliance Repair, Home Upgrades & More | Hovisu",
      },
      {
        name: "description",
        content:
          "Explore Hovisu home services, including appliance repair, signature home upgrades, home repairs, spa and salon services. Find the right service for your home.",
      },
      {
        name: "keywords",
        content:
          "home services, appliance repair, home improvement, home upgrades, home repair services, spa and salon services, home service provider",
      },
      { name: "robots", content: "index, follow" },
    ],
  }),
});

/* -------------------------------------------------- */
/* Images                                              */
/* -------------------------------------------------- */

const IMG = {
  hero: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85",
  appliance:
    "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=1000&q=85",
  upgrades:
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
  repairs:
    "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=85",
  salon:
    "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1000&q=85",
  professional:
    "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=1200&q=85",
  home:
    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85",
  interior:
    "https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1200&q=85",
};

/* -------------------------------------------------- */
/* Service categories                                  */
/* -------------------------------------------------- */

const services = [
  {
    number: "01",
    title: "Appliance Repair",
    description:
      "Keep your everyday essentials running smoothly with professional appliance repair and maintenance services.",
    image: IMG.appliance,
    icon: Refrigerator,
    items: [
      "Refrigerator and freezer repair",
      "Washing machine repair",
      "Air conditioning services",
      "Kitchen appliance repair",
    ],
  },
  {
    number: "02",
    title: "Signature Home Upgrades",
    description:
      "Give your living spaces a fresh look with thoughtful upgrades that bring comfort, functionality and style together.",
    image: IMG.upgrades,
    icon: Sparkles,
    items: [
      "Interior improvements",
      "Home styling and upgrades",
      "Space enhancement",
      "Custom home improvements",
    ],
  },
  {
    number: "03",
    title: "Home Repairs & Upgrades",
    description:
      "From everyday fixes to larger home improvements, get help keeping your home comfortable and well maintained.",
    image: IMG.repairs,
    icon: Hammer,
    items: [
      "General home repairs",
      "Electrical maintenance",
      "Plumbing assistance",
      "Painting and finishing",
    ],
  },
  {
    number: "04",
    title: "Spa & Salon",
    description:
      "Make time for yourself with convenient personal care, beauty and wellness services.",
    image: IMG.salon,
    icon: Scissors,
    items: [
      "Beauty and grooming",
      "Hair care and styling",
      "Personal care services",
      "Relaxation and wellness",
    ],
  },
];

const panels = [
  {
    id: "appliance",
    image: IMG.appliance,
    alt: "Modern home appliance",
    status: "Appliance care",
  },
  {
    id: "upgrades",
    image: IMG.upgrades,
    alt: "Beautiful upgraded home interior",
    status: "Home upgrades",
  },
  {
    id: "repairs",
    image: IMG.professional,
    alt: "Professional home maintenance",
    status: "Home repairs",
  },
  {
    id: "salon",
    image: IMG.salon,
    alt: "Modern spa and salon interior",
    status: "Personal care",
  },
];

const processSteps = [
  {
    number: "01",
    title: "Explore the services",
    description:
      "Browse our range of home services and find the solution that matches your needs.",
    icon: Home,
  },
  {
    number: "02",
    title: "Choose what you need",
    description:
      "Select your preferred service and share the details of the work you want done.",
    icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Connect with a professional",
    description:
      "Get connected with a suitable service professional for your requirements.",
    icon: Wrench,
  },
  {
    number: "04",
    title: "Enjoy your refreshed home",
    description:
      "Get your home service completed and enjoy a more comfortable living space.",
    icon: CheckCircle2,
  },
];

const faqs = [
  {
    question: "What types of home services does Hovisu offer?",
    answer:
      "Hovisu offers a range of home services, including appliance repair, signature home upgrades, general home repairs and upgrades, and spa and salon services. More service categories can be explored as they become available.",
  },
  {
    question: "Can I book appliance repair services?",
    answer:
      "Yes. You can explore appliance repair services for household appliances and select the service that matches your requirements.",
  },
  {
    question: "What are Signature Home Upgrades?",
    answer:
      "Signature Home Upgrades focus on improving the appearance, comfort and functionality of your living spaces through home enhancement and improvement services.",
  },
  {
    question: "Can I find home repair professionals through Hovisu?",
    answer:
      "Hovisu helps customers explore home repair and maintenance services for different household requirements, including general repairs and home improvements.",
  },
  {
    question: "Does Hovisu offer spa and salon services?",
    answer:
      "Yes. Spa and salon services are part of the service categories offered through Hovisu, covering personal care, beauty and wellness requirements.",
  },
  {
    question: "How do I get started?",
    answer:
      "Start by exploring the available service categories, select the service you need and follow the booking process to submit your requirements.",
  },
];

/* -------------------------------------------------- */
/* Shared styles                                       */
/* -------------------------------------------------- */

const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#ff8c00] px-6 py-3.5 font-bold text-[#0e2238] shadow-[0_3px_0_#b85f00] transition hover:bg-[#ffa126] active:translate-y-[2px] active:shadow-[0_1px_0_#b85f00]";

const inlineLink =
  "inline-flex items-center gap-2 font-bold text-[#b85f00] underline decoration-2 underline-offset-4 transition hover:text-[#8f4800]";

/* -------------------------------------------------- */
/* Page                                                */
/* -------------------------------------------------- */

function ServicesPage() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const elements = [
      ...document.querySelectorAll<HTMLElement>("[data-panel]"),
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(Number((entry.target as HTMLElement).dataset.panel));
          }
        }
      },
      {
        rootMargin: "-40% 0px -50% 0px",
      },
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <main
      className="min-h-screen overflow-hidden bg-[#f3f6f9] text-[#0e2238] antialiased"
      style={{ fontFamily: "'Figtree', system-ui, sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700;800&display=swap');

        .ps-head {
          font-family: 'Bricolage Grotesque', 'Figtree', sans-serif;
          letter-spacing: -0.035em;
        }

        .ps-grid {
          background-image:
            linear-gradient(to right, rgba(14,34,56,.045) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(14,34,56,.045) 1px, transparent 1px);
          background-size: 36px 36px;
        }

        .service-card img {
          transition: transform .7s cubic-bezier(.2,.7,.2,1);
        }

        .service-card:hover img {
          transform: scale(1.055);
        }

        .service-card .service-arrow {
          transition: transform .3s ease, background .3s ease;
        }

        .service-card:hover .service-arrow {
          transform: translate(3px,-3px);
          background: #ff8c00;
        }

        .service-line {
          transform-origin: left;
          animation: service-line 1s ease-out both;
        }

        @keyframes service-line {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      {/* -------------------------------------------------- */}
      {/* HERO */}
      {/* -------------------------------------------------- */}

      <section className="ps-grid relative border-b border-[#d5dee8]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:py-24">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#d5dee8] bg-white px-4 py-2 text-sm font-bold text-[#53677e]">
              <span className="h-2 w-2 rounded-full bg-[#ff8c00]" />
              Your home, taken care of
            </div>

            <h1 className="ps-head max-w-2xl text-4xl font-extrabold leading-[1.06] sm:text-5xl lg:text-[3.8rem]">
              Everything your home needs,{" "}
              <span className="relative inline-block text-[#b85f00]">
                all in one place.
                <span className="service-line absolute -bottom-2 left-0 h-1 w-full rounded-full bg-[#ff8c00]" />
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#53677e] sm:text-xl">
              From appliance repairs and home improvements to personal care
              services, Hovisu makes it easier to find the services that make
              everyday living better.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <a href="#services" className={primaryBtn}>
                Explore Our Services
                <ArrowRight className="h-4 w-4" />
              </a>

              <a href="#how-it-works" className={inlineLink}>
                How it works
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 text-sm font-semibold text-[#53677e]">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#b85f00]" />
                Multiple service categories
              </span>
              <span className="flex items-center gap-2">
                <Home className="h-4 w-4 text-[#b85f00]" />
                Everyday home solutions
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-[#ffb455]/30 blur-3xl" />

            <div className="relative overflow-hidden rounded-[1.5rem] bg-[#dce4ec] shadow-[0_25px_65px_rgba(14,34,56,.14)]">
              <img
                src={IMG.hero}
                alt="Beautiful and comfortable modern home interior"
                className="h-[370px] w-full object-cover sm:h-[480px]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#0e2238]/70 via-transparent to-transparent" />

              <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-white/30 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:bottom-7 sm:left-7 sm:right-7 sm:p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fff0dc] text-[#b85f00]">
                    <Home className="h-6 w-6" />
                  </div>

                  <div className="min-w-0">
                    <p className="ps-head text-lg font-extrabold">
                      A better home starts here.
                    </p>
                    <p className="mt-1 text-sm text-[#64748b]">
                      Discover services for every corner of life.
                    </p>
                  </div>

                  <ArrowUpRight className="ml-auto h-6 w-6 shrink-0 text-[#b85f00]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* SERVICE INTRO */}
      {/* -------------------------------------------------- */}

      <section id="services" className="scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="text-sm font-extrabold uppercase tracking-[.18em] text-[#b85f00]">
                What we offer
              </span>

              <h2 className="ps-head mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                The right service for every part of your home.
              </h2>
            </div>

            <p className="max-w-md text-lg leading-relaxed text-[#53677e]">
              From essential household fixes to meaningful home improvements
              and personal care, explore our range of services.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <a
                  key={service.number}
                  href="#service-details"
                  className="service-card group flex flex-col overflow-hidden rounded-2xl border border-[#dce3eb] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#f1b86e] hover:shadow-[0_20px_45px_rgba(14,34,56,.09)]"
                >
                  <div className="relative h-56 overflow-hidden bg-[#e7edf2]">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />

                    <div className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#b85f00] shadow-md">
                      <Icon className="h-5 w-5" />
                    </div>

                    <span className="absolute bottom-4 right-4 rounded-md bg-[#0e2238]/85 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
                      {service.number}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="ps-head text-xl font-extrabold leading-snug">
                      {service.title}
                    </h3>

                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#64748b]">
                      {service.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-[#e6ebf0] pt-4">
                      <span className="text-sm font-bold text-[#b85f00]">
                        Explore services
                      </span>

                      <span className="service-arrow flex h-9 w-9 items-center justify-center rounded-full bg-[#fff0dc] text-[#b85f00]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* STICKY STORY SECTION */}
      {/* -------------------------------------------------- */}

      <section
        id="service-details"
        className="border-y border-[#d5dee8] bg-white"
      >
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:px-8">

          {/* Sticky image */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 h-[calc(100vh-5rem)] py-8">
              <div className="relative h-full overflow-hidden rounded-2xl bg-[#0e2238] shadow-xl">
                {panels.map((panel, index) => (
                  <img
                    key={panel.id}
                    src={panel.image}
                    alt={panel.alt}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                      active === index ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}

                <div className="absolute inset-0 bg-gradient-to-t from-[#0e2238]/70 via-transparent to-transparent" />

                <div className="absolute bottom-6 left-6 right-6 rounded-xl bg-white/95 p-5 shadow-xl backdrop-blur">
                  <div className="flex items-center justify-between gap-3">
                    <span className="ps-head text-lg font-extrabold">
                      Explore Hovisu
                    </span>

                    <span className="rounded-full bg-[#0e2238] px-3 py-1.5 text-xs font-bold text-white">
                      {panels[active].status}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {panels.map((panel, index) => (
                      <span
                        key={panel.id}
                        className={`h-1.5 rounded-full transition-colors duration-500 ${
                          index <= active
                            ? "bg-[#ff8c00]"
                            : "bg-[#d5dee8]"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Scrolling content */}
          <div>
            {/* Appliance repair */}
            <article
              data-panel="0"
              className="border-b border-[#d5dee8] py-16 lg:py-24"
            >
              <img
                src={IMG.appliance}
                alt="Household appliance repair"
                className="mb-7 h-64 w-full rounded-2xl object-cover lg:hidden"
                loading="lazy"
              />

              <span className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-[#b85f00]">
                <Refrigerator className="h-4 w-4" />
                01 / Appliance repair
              </span>

              <h2 className="ps-head mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
                Keep your home running, one repair at a time.
              </h2>

              <div className="mt-6 space-y-5 text-lg leading-relaxed text-[#53677e]">
                <p>
                  Household appliances are part of everyday life. When
                  something stops working, even simple routines can become
                  difficult.
                </p>

                <p>
                  Find appliance repair services that help you get your
                  essential household equipment back in working order.
                </p>
              </div>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {services[0].items.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm font-semibold text-[#334a62]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#b85f00]" />
                    {item}
                  </li>
                ))}
              </ul>

              <a href="#booking" className={`${inlineLink} mt-9`}>
                Explore appliance services
                <ArrowRight className="h-4 w-4" />
              </a>
            </article>

            {/* Signature upgrades */}
            <article
              data-panel="1"
              className="border-b border-[#d5dee8] py-16 lg:py-24"
            >
              <img
                src={IMG.upgrades}
                alt="Beautiful home interior upgrades"
                className="mb-7 h-64 w-full rounded-2xl object-cover lg:hidden"
                loading="lazy"
              />

              <span className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-[#b85f00]">
                <Sparkles className="h-4 w-4" />
                02 / Signature home upgrades
              </span>

              <h2 className="ps-head mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
                Make your space feel more like you.
              </h2>

              <div className="mt-6 space-y-5 text-lg leading-relaxed text-[#53677e]">
                <p>
                  Your home should reflect your lifestyle. Sometimes a few
                  thoughtful improvements can completely change how a space
                  looks and feels.
                </p>

                <p>
                  Discover signature home upgrade services designed to help
                  enhance your interiors, refresh your surroundings and
                  improve everyday comfort.
                </p>
              </div>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {services[1].items.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm font-semibold text-[#334a62]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#b85f00]" />
                    {item}
                  </li>
                ))}
              </ul>

              <a href="#booking" className={`${inlineLink} mt-9`}>
                Explore home upgrades
                <ArrowRight className="h-4 w-4" />
              </a>
            </article>

            {/* Home repairs */}
            <article
              data-panel="2"
              className="border-b border-[#d5dee8] py-16 lg:py-24"
            >
              <img
                src={IMG.repairs}
                alt="Home repair and maintenance professional"
                className="mb-7 h-64 w-full rounded-2xl object-cover lg:hidden"
                loading="lazy"
              />

              <span className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-[#b85f00]">
                <Hammer className="h-4 w-4" />
                03 / Home repairs & upgrades
              </span>

              <h2 className="ps-head mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
                Little fixes. Bigger improvements. Better living.
              </h2>

              <div className="mt-6 space-y-5 text-lg leading-relaxed text-[#53677e]">
                <p>
                  Every home needs attention from time to time. From small
                  maintenance jobs to improvements that make a difference,
                  getting the right help matters.
                </p>

                <p>
                  Explore home repair and upgrade services to keep your
                  living space functional, comfortable and looking its best.
                </p>
              </div>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {services[2].items.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm font-semibold text-[#334a62]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#b85f00]" />
                    {item}
                  </li>
                ))}
              </ul>

              <a href="#booking" className={`${inlineLink} mt-9`}>
                Explore repair services
                <ArrowRight className="h-4 w-4" />
              </a>
            </article>

            {/* Spa and salon */}
            <article
              data-panel="3"
              className="py-16 lg:py-24"
            >
              <img
                src={IMG.salon}
                alt="Modern spa and salon interior"
                className="mb-7 h-64 w-full rounded-2xl object-cover lg:hidden"
                loading="lazy"
              />

              <span className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-[#b85f00]">
                <Scissors className="h-4 w-4" />
                04 / Spa & salon
              </span>

              <h2 className="ps-head mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
                A little time for yourself goes a long way.
              </h2>

              <div className="mt-6 space-y-5 text-lg leading-relaxed text-[#53677e]">
                <p>
                  Taking care of yourself should feel simple and convenient.
                  Make room in your routine for the personal care and
                  wellness services you enjoy.
                </p>

                <p>
                  Explore spa and salon services that bring beauty, grooming
                  and personal care closer to your everyday lifestyle.
                </p>
              </div>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {services[3].items.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm font-semibold text-[#334a62]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#b85f00]" />
                    {item}
                  </li>
                ))}
              </ul>

              <a href="#booking" className={`${inlineLink} mt-9`}>
                Explore personal care
                <ArrowRight className="h-4 w-4" />
              </a>
            </article>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* WHY HOVISU */}
      {/* -------------------------------------------------- */}

      <section className="ps-grid px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-sm font-extrabold uppercase tracking-[.18em] text-[#b85f00]">
              The Hovisu difference
            </span>

            <h2 className="ps-head mt-4 text-3xl font-extrabold sm:text-4xl lg:text-5xl">
              Home services should feel simple.
            </h2>

            <p className="mt-5 text-lg leading-relaxed text-[#53677e]">
              Finding the right service shouldn't be another household task.
              Hovisu brings different service needs together in one convenient
              place.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "Services in one place",
                description:
                  "Explore different home and personal care categories without jumping between multiple platforms.",
              },
              {
                icon: Clock3,
                title: "Convenient discovery",
                description:
                  "Find services that match your requirements and make it easier to get started.",
              },
              {
                icon: Headphones,
                title: "A simpler experience",
                description:
                  "Move from exploring a service to sharing your requirements through a straightforward experience.",
              },
            ].map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-[#dce3eb] bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg sm:p-8"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#fff0dc] text-[#b85f00]">
                  <Icon className="h-7 w-7" />
                </div>

                <h3 className="ps-head mt-7 text-xl font-extrabold">
                  {title}
                </h3>

                <p className="mt-3 leading-relaxed text-[#64748b]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* HOW IT WORKS */}
      {/* -------------------------------------------------- */}

      <section
        id="how-it-works"
        className="border-y border-[#d5dee8] bg-white px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
            <div>
              <span className="text-sm font-extrabold uppercase tracking-[.18em] text-[#b85f00]">
                Simple process
              </span>

              <h2 className="ps-head mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                Getting the help you need is easier than you think.
              </h2>

              <p className="mt-6 text-lg leading-relaxed text-[#53677e]">
                Whether you need a quick repair, a home improvement or a
                personal care service, getting started is simple.
              </p>

              <a href="#booking" className={`${primaryBtn} mt-8`}>
                Find Your Service
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="space-y-0">
              {processSteps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.number}
                    className="relative flex gap-5 border-b border-[#dce3eb] py-7 first:pt-0 last:border-0 last:pb-0 sm:gap-7"
                  >
                    {index !== processSteps.length - 1 && (
                      <span className="absolute bottom-0 left-[23px] top-16 w-px bg-[#d5dee8]" />
                    )}

                    <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fff0dc] text-[#b85f00]">
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-3">
                        <span className="text-xs font-extrabold tracking-widest text-[#b85f00]">
                          STEP {step.number}
                        </span>
                      </div>

                      <h3 className="ps-head text-xl font-extrabold sm:text-2xl">
                        {step.title}
                      </h3>

                      <p className="mt-2 max-w-lg leading-relaxed text-[#64748b]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* SECONDARY IMAGE BANNER */}
      {/* -------------------------------------------------- */}

      <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#0e2238]">
          <img
            src={IMG.home}
            alt="Comfortable modern home"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#0e2238] via-[#0e2238]/90 to-[#0e2238]/40" />

          <div className="relative max-w-2xl px-7 py-16 sm:px-12 sm:py-20 lg:px-16 lg:py-24">
            <span className="text-sm font-extrabold uppercase tracking-[.18em] text-[#ffb455]">
              More than just home repairs
            </span>

            <h2 className="ps-head mt-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
              Your home deserves care in every little detail.
            </h2>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#c4d0dd]">
              From keeping your appliances in shape to creating a space
              you'll love coming home to, discover services that support
              the way you live.
            </p>

            <a
              href="#services"
              className="mt-9 inline-flex items-center gap-2 rounded-lg bg-[#ff8c00] px-6 py-3.5 font-bold text-[#0e2238] transition hover:bg-[#ffa126]"
            >
              Discover All Services
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* FAQ */}
      {/* -------------------------------------------------- */}

      <section
        id="faq"
        className="border-y border-[#d5dee8] bg-white py-20 lg:py-24"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            }),
          }}
        />

        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
          <div>
            <span className="text-sm font-extrabold uppercase tracking-[.18em] text-[#b85f00]">
              Need to know more?
            </span>

            <h2 className="ps-head mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              Frequently asked questions.
            </h2>

            <p className="mt-5 max-w-sm text-lg leading-relaxed text-[#53677e]">
              Have questions about our home services? Find answers to some
              of the most common questions.
            </p>

            <a href="#booking" className={`${inlineLink} mt-7`}>
              Get in touch
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="divide-y divide-[#d5dee8] border-y border-[#d5dee8]">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group py-5 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5">
                  <h3 className="ps-head text-lg font-extrabold leading-snug">
                    {faq.question}
                  </h3>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fff0dc] text-xl text-[#b85f00] transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>

                <p className="mt-4 max-w-2xl leading-relaxed text-[#64748b]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* FINAL CTA */}
      {/* -------------------------------------------------- */}

      <section
        id="booking"
        className="relative overflow-hidden bg-[#0e2238] px-4 py-20 text-white sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="absolute -right-32 -top-40 h-96 w-96 rounded-full bg-[#ff8c00]/10 blur-[100px]" />

        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-10 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="text-sm font-extrabold uppercase tracking-[.18em] text-[#ffb455]">
              Let's make home better
            </span>

            <h2 className="ps-head mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Whatever your home needs, start with Hovisu.
            </h2>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#b9c8d8]">
              Explore our services and find the right help for your home,
              your lifestyle and your everyday needs.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-4">
            <Link to="/" className={primaryBtn}>
              Explore Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}