import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import CategoriesBlock from "@/components/user/categories-block";
import {
  ArrowRight,
  Bug,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  HelpCircle,
  Paintbrush,
  Plug,
  Search,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  Users,
  Wrench,
} from "lucide-react";

export const Route = createFileRoute("/_user/services-page")({
  component: ServicesPage,
  head: () => ({
    meta: [
      {
        title:
          "Home Services in Rudrapur: AC, Plumbing, Electrical, Cleaning | OdyNow",
      },
      {
        name: "description",
        content:
          "Book AC repair, plumbers, electricians, deep cleaning, painting and pest control in Rudrapur. Verified professionals, prices shown before you book.",
      },
      {
        name: "keywords",
        content:
          "home services near me, AC repair, plumber near me, electrician near me, home deep cleaning, house painting, pest control, verified professionals",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Home Services Near You | OdyNow" },
      {
        property: "og:description",
        content:
          "Book verified home service professionals. See the price before you confirm with OdyNow.",
      },
      { property: "og:url", content: "https://services.odynow.com/services-page" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://services.odynow.com/services-page" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(jsonLd),
      },
    ],
  }),
});

const services = [
  {
    id: "ac",
    title: "AC repair and service in Rudrapur",
    shortTitle: "AC Repair",
    description:
      "An AC that cools weakly, drips indoors or trips the power usually has a simple cause, like a clogged filter, low gas or a worn capacitor. Our technicians find the fault and fix it, often in one visit. Book a regular AC service before the hot months to keep the cooling strong and catch small problems early.",
    tasks: ["AC repair for split and window units", "AC service with filter and coil cleaning", "AC gas refilling", "AC installation and uninstallation"],
    price: "Starting from ₹[price]",
    icon: Snowflake,
    image: "/services/ac-repair-and-service.webp",
    cta: "Book AC Service",
    details: "View AC repair details →",
  },
  {
    id: "plumbing",
    title: "Plumber in Rudrapur",
    shortTitle: "Plumbing",
    description:
      "A small leak under the sink can quietly ruin a cabinet, and a slow drain tends to get worse. Book a plumber for tap repair, leakage repair, blocked drain cleaning, pipe fitting, or installing taps, showers and toilets. If water is spreading, pick the earliest slot and turn off the main valve while you wait.",
    tasks: ["Tap and mixer repair or replacement", "Leakage repair in pipes and fittings", "Blocked drain and toilet cleaning", "Bathroom and kitchen fitting installation"],
    price: "Starting from ₹[price]",
    icon: Wrench,
    image: "/services/plumber-service.webp",
    cta: "Book a Plumber",
    details: "View plumbing details →",
  },
  {
    id: "electrical",
    title: "Electrician in Rudrapur",
    shortTitle: "Electrical",
    description:
      "Our electricians handle fan installation, light fittings, switchboard repair, socket replacement and wiring repair. They can also trace why your MCB keeps tripping. Sparks, a burning smell or a hot switch are signs to stop using that point and book an electrician soon.",
    tasks: ["Fan, light and geyser point installation", "Switch, socket and switchboard repair", "Wiring repair and fault finding", "MCB and inverter connection checks"],
    price: "Starting from ₹[price]",
    icon: Plug,
    image: "/services/electrician-service.webp",
    cta: "Book an Electrician",
    details: "View electrical details →",
  },
  {
    id: "cleaning",
    title: "Home deep cleaning in Rudrapur",
    shortTitle: "Deep Cleaning",
    description:
      "A deep clean reaches the grease on kitchen tiles, the hard-water stains in the bathroom and the dust on top of cupboards. Book a full home deep clean, or just the room that needs it most. People often book one before a festival, after renovation work or before moving into a new home.",
    tasks: ["Full home deep cleaning", "Bathroom cleaning", "Kitchen cleaning", "Sofa and carpet cleaning", "Move-in and move-out cleaning"],
    price: "Starting from ₹[price]",
    icon: Sparkles,
    image: "/services/home-deep-cleaning.webp",
    cta: "Book Deep Cleaning",
    details: "View cleaning details →",
  },
  {
    id: "painting",
    title: "House painting in Rudrapur",
    shortTitle: "Painting",
    description:
      "Whether it's one bedroom or the whole house, our painters handle interior and exterior painting. They cover your furniture, fix small cracks, prepare the walls and clean up afterwards. You get a quote before work begins, so the wall painting cost is agreed up front.",
    tasks: ["Interior painting for rooms or the full home", "Exterior painting", "Single wall or texture painting", "Wall putty and crack repair before painting"],
    price: "Starting from ₹[price] or [free site visit for a quote]",
    icon: Paintbrush,
    image: "/services/house-painting.webp",
    cta: "Get a Painting Quote",
    details: "View painting details →",
  },
  {
    id: "pest",
    title: "Pest control in Rudrapur",
    shortTitle: "Pest Control",
    description:
      "Cockroaches, termites and bed bugs each need a different treatment, and a general spray rarely clears them for good. Our pest control professionals pick the treatment that fits the pest and the size of your home. Book termite treatment as soon as you see mud tubes or hollow-sounding wood.",
    tasks: ["Cockroach control", "Termite treatment", "Bed bug treatment", "General pest control"],
    price: "Starting from ₹[price]",
    icon: Bug,
    image: "/services/pest-control.webp",
    cta: "Book Pest Control",
    details: "View pest control details →",
  },
];

const reasons = [
  {
    icon: ShieldCheck,
    description:
      "Each pro is vetted before their first booking so you know who’s coming in your home.",
  },
  {
    icon: CheckCircle2,
    description:
      "You get the price for each service before you confirm it, so no new numbers appear once the job begins.",
  },
  {
    icon: Clock3,
    description:
      "You can schedule urgent jobs for the same day and monitor each booking from request to final payment.",
  },
];

const steps = [
  {
    number: "01",
    description:
      "Choose your service and see price.",
    icon: Search,
  },
  {
    number: "02",
    description:
      "Pick a time and date or same day slot for urgent work.",
    icon: CalendarDays,
  },
  {
    number: "03",
    description:
      "A certified pro comes to your house and gets it done.",
    icon: ShieldCheck,
  },
  {
    number: "04",
    description:
      "Keep an eye on the booking in your account until it's paid and closed.",
    icon: CheckCircle2,
  },
];

const faqs = [
  {
    question: "How long does an AC service take?",
    answer:
      "A standard service on one split AC usually takes about an hour. Gas refilling or a repair can add more time, depending on the fault.",
  },
  {
    question: "Why is my AC running but not cooling?",
    answer:
      "The most common causes are a dirty filter, low refrigerant gas or a blocked outdoor unit. Clean the filter first; if the cooling is still weak, book an AC repair so a technician can check the gas and the compressor.",
  },
  {
    question: "What should I do while I wait for a plumber to fix a leak?",
    answer:
      "Turn off the main water valve or the valve under the leaking fitting, move anything that could get wet, and put a bucket under the drip. Then book the earliest plumber slot.",
  },
  {
    question: "Why does my MCB keep tripping?",
    answer:
      "An MCB usually trips because a circuit is overloaded, there is a short circuit, or an appliance is leaking current to earth. Unplug heavy appliances and reset it once; if it trips again, book an electrician instead of forcing it back on.",
  },
  {
    question: "How long does home deep cleaning take?",
    answer:
      "It depends on the size of your home: a single room can take an hour or two, while a full home can take most of a day.",
  },
  {
    question: "Do I need to be home during the service?",
    answer:
      "Yes, someone should be home to let the professional in, show them the problem and check the work before the booking is closed.",
  },
  {
    question: "How do I know if my home has termites?",
    answer:
      "Look for thin mud tubes on walls, wood that sounds hollow when tapped, or small piles of what looks like sawdust. If you see any of these, book a termite treatment soon, as the damage spreads out of sight.",
  },
  {
    question: "How often should I get pest control done?",
    answer:
      "Most homes book general pest control for cockroaches every few months, and termite treatment when signs appear or as the professional advises. Kitchens and older buildings may need it more often.",
  },
  {
    question: "Is pest control safe for children and pets?",
    answer:
      "Ask about the products being used when you book, and follow the professional's advice on how long to keep children and pets away from treated rooms.",
  },
  {
    question: "How do I get a quote for house painting?",
    answer:
      "Book a painting quote on OdyNow and a professional will come out and measure the walls / give you a price based on your room sizes. You get the full price before any work begins.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://services.odynow.com/#organization",
      name: "OdyNow",
      url: "https://services.odynow.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://services.odynow.com/logo.png",
      },
      description:
        "OdyNow connects customers with verified home service professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control. It also helps service businesses manage bookings, technicians and payments.",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "odynow01@gmail.com",
        url: "https://services.odynow.com/contact-us",
        areaServed: "IN",
        availableLanguage: ["English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://services.odynow.com/#website",
      url: "https://services.odynow.com/",
      name: "OdyNow",
      publisher: { "@id": "https://services.odynow.com/#organization" },
      inLanguage: "en-IN",
    },
    {
      "@type": "WebPage",
      "@id": "https://services.odynow.com/#webpage",
      url: "https://services.odynow.com/",
      name: "Home Services in Rudrapur: AC, Plumbing, Electrical, Cleaning | OdyNow",
      description:
        "Book AC repair, plumbers, electricians, deep cleaning, painting and pest control in Rudrapur. Verified professionals, prices shown before you book.",
      isPartOf: { "@id": "https://services.odynow.com/#website" },
      about: { "@id": "https://services.odynow.com/#organization" },
      mainEntity: { "@id": "https://services.odynow.com/#services" },
      inLanguage: "en-IN",
    },
    {
      "@type": "ItemList",
      "@id": "https://services.odynow.com/#services",
      name: "Home Services Available on OdyNow",
      numberOfItems: 6,
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      itemListElement: services.map((service, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Service",
          name: service.title,
          description: service.description,
          provider: { "@id": "https://services.odynow.com/#organization" },
          areaServed: {
            "@type": "City",
            name: "Rudrapur",
            containedInPlace: {
              "@type": "State",
              name: "Uttarakhand",
            },
          },
        },
      })),
    },
    {
      "@type": "FAQPage",
      "@id": "https://services.odynow.com/#faq",
      isPartOf: { "@id": "https://services.odynow.com/#webpage" },
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

function ServicesPage() {
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return services;
    // Match the start of a word in the service's name or in the jobs it lists. The long
    // description is left out and so are the middles of words: "ac" sits inside "replacement" and
    // "cockroach", so every service used to come back for "AC".
    const wordStart = new RegExp(
      String.raw`(^|[^a-z0-9])${term.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`)}`,
      "u",
    );
    return services.filter((service) =>
      [service.title, service.shortTitle, ...service.tasks].some((text) =>
        wordStart.test(text.toLowerCase()),
      ),
    );
  }, [search]);

  return (
    <main
      className="min-h-screen overflow-hidden bg-[#fffaf4] text-[#202a35] antialiased"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .hovisu-heading { letter-spacing: -0.045em; }
        .hovisu-grid {
          background-image:
            linear-gradient(to right, rgba(126, 82, 37, .045) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(126, 82, 37, .045) 1px, transparent 1px);
          background-size: 38px 38px;
        }
        .hovisu-card-image { transition: transform .65s cubic-bezier(.2,.7,.2,1); }
        .hovisu-card:hover .hovisu-card-image { transform: scale(1.05); }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; }
        }
      `}</style>

      {/* HERO */}
      <section className="hovisu-grid relative border-b border-orange-100">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.04fr_.96fr] lg:gap-16 lg:px-8 lg:py-24">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-sm font-bold text-orange-800 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#f28a20]" />
              Home services made simpler
            </span>

            <h1 className="hovisu-heading mt-6 max-w-2xl text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.7rem]">
              Home repair and cleaning services{" "}
              <span className="text-[#e87916]">in Rudrapur</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              AC repair, plumbers, electricians, deep cleaning, painting and pest control, all from verified professionals. Click on a service to view the price before booking.
            </p>

            <div className="mt-8 max-w-xl">
              <label
                htmlFor="service-search"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                What do you need cleaned or repaired today?
              </label>
              <div className="flex flex-col gap-3 rounded-2xl border border-orange-100 bg-white p-2 shadow-[0_14px_40px_rgba(110,70,30,.09)] sm:flex-row">
                <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                  <Search className="h-5 w-5 shrink-0 text-orange-600" />
                  <input
                    id="service-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Try AC repair, plumbing, cleaning..."
                    className="h-12 w-full min-w-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </div>
                <a
                  href="#services"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#f28a20] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#df7410]"
                >
                  Book a Service
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <Link
                to="/partner"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-slate-700 transition hover:text-orange-700"
              >
                Are you a pro? Partner up
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-4 border-t border-orange-100 pt-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>
                  <strong className="text-slate-900">4.8</strong> average
                  service rating
                </span>
              </div>
              <div className="text-sm font-semibold text-slate-600">
                <strong className="text-slate-900">10K+</strong> happy
                customers
              </div>
              <div className="text-sm font-semibold text-slate-600">
                <strong className="text-slate-900">500+</strong> verified
                professionals
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-orange-200/70 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] bg-orange-100 shadow-[0_28px_70px_rgba(103,66,31,.16)]">
              <img
                src="/services/home%20page.webp"
                alt="Bright, comfortable modern home interior"
                className="h-90 w-full object-cover sm:h-120"
              />
              <div className="absolute inset-0 bg-linear-to-t from-slate-950/65 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-xl backdrop-blur sm:bottom-7 sm:left-7 sm:right-7 sm:p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-900">
                      Know the price. Know who's coming.
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Book home services with more clarity.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-[.75fr_1.25fr] md:items-center">
          <span className="text-sm font-extrabold uppercase tracking-[.18em] text-orange-700">
            A better way to get things done
          </span>
          <div>
            <p className="text-base leading-8 text-slate-600 sm:text-lg">
              If something is broken, not cooling anymore or needs a good clean you can book someone for it here. Every professional on OdyNow is verified before they take a booking, and every service shows its price up front. Choose a slot that suits you, or a same-day slot if it can't wait.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {services.map((service) => (
                <a
                  key={service.id}
                  href={`#${service.id}`}
                  className="rounded-full border border-orange-200 bg-white px-4 py-2 text-sm font-bold text-orange-800 shadow-sm transition hover:bg-orange-50"
                >
                  {service.shortTitle}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CategoriesBlock />

      {/* SERVICES */}
      <section
        id="services"
        className="scroll-mt-20 bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-extrabold uppercase tracking-[.18em] text-orange-700">
              What we do
            </span>
            <h2 className="hovisu-heading mt-4 text-3xl font-extrabold sm:text-4xl lg:text-5xl">
              Home services we provide in Rudrapur
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
              Pick a service to see its price and the slots available in your
              area.
            </p>
          </div>

          {search && (
            <div className="mt-8 flex items-center justify-between gap-3 rounded-xl bg-orange-50 px-4 py-3 text-sm text-slate-700">
              <span>
                Showing {filteredServices.length} service
                {filteredServices.length === 1 ? "" : "s"} for “{search}”
              </span>
              <button
                type="button"
                onClick={() => setSearch("")}
                className="font-bold text-orange-700 hover:text-orange-900"
              >
                Clear search
              </button>
            </div>
          )}

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service, index) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.id}
                  className="hovisu-card group scroll-mt-24 flex h-full flex-col overflow-hidden rounded-2xl border border-orange-100 bg-[#fffdf9] transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-[0_20px_50px_rgba(111,70,31,.10)]"
                >
                  <div className="relative h-52 overflow-hidden bg-orange-50">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="hovisu-card-image h-full w-full object-cover"
                    />
                    <div className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-orange-700 shadow-md">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="absolute right-4 top-4 rounded-full bg-slate-900/75 px-3 py-1.5 text-xs font-bold text-white">
                      0{index + 1}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
                      {service.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                      {service.description}
                    </p>
                    <p className="mt-5 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                      What you can book:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {service.tasks.map((task) => (
                        <span
                          key={task}
                          className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-900"
                        >
                          {task}
                        </span>
                      ))}
                    </div>
                   
                  </div>
                </article>
              );
            })}
          </div>

          {filteredServices.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-orange-200 bg-orange-50/60 px-6 py-12 text-center">
              <p className="text-lg font-extrabold text-slate-900">
                Can't find that service?
              </p>
              <p className="mt-2 text-slate-600">
                Tell us what you need and our team can help you find the right
                professional.
              </p>
              <Link
                to="/contact-us"
                className="mt-5 inline-flex items-center gap-2 font-extrabold text-orange-700"
              >
                Tell us the job <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          <p className="mt-10 text-center text-sm text-slate-600">
            Need something not listed here?{" "}
            <Link
              to="/contact-us"
              className="font-extrabold text-orange-700 hover:text-orange-900"
            >
              Tell us about the job <span aria-hidden="true">→</span>
            </Link>{" "}
            and we'll find a professional who can help.
          </p>
        </div>
      </section>

      {/* WHY HOVISU */}
      <section className="hovisu-grid px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-sm font-extrabold uppercase tracking-[.18em] text-orange-700">
              The OdyNow difference
            </span>
            <h2 className="hovisu-heading mt-4 text-3xl font-extrabold sm:text-4xl lg:text-5xl">
              Why book home services on OdyNow
            </h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map(({ icon: Icon, description }) => (
              <article
                key={description}
                className="rounded-2xl border border-orange-100 bg-white p-6 shadow-[0_8px_28px_rgba(100,65,30,.04)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
                  <Icon className="h-6 w-6" />
                </div>
                <p className="mt-5 text-base leading-7 text-slate-700">
                  {description}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-10 text-center">
            <a
              href="#services"
              className="inline-flex items-center gap-2 rounded-full bg-[#f28a20] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-900/10 transition hover:bg-[#df7410]"
            >
              View Services/Pricing <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* HOW TO BOOK */}
      <section
        id="how-it-works"
        className="bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
            <div>
              <span className="text-sm font-extrabold uppercase tracking-[.18em] text-orange-700">
                Simple booking
              </span>
              <h2 className="hovisu-heading mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                Reservations
              </h2>
              <a
                href="#services"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#f28a20] px-6 py-3.5 font-extrabold text-white transition hover:bg-[#df7410]"
              >
                Book a service <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="space-y-0">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="relative flex gap-5 border-b border-orange-100 py-7 first:pt-0 last:border-0 last:pb-0 sm:gap-7"
                  >
                    {index !== steps.length - 1 && (
                      <span className="absolute bottom-0 left-6 top-16 w-px bg-orange-200" />
                    )}
                    <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-xs font-extrabold tracking-widest text-orange-700">
                        STEP {step.number}
                      </span>
                      <p className="mt-2 max-w-lg leading-7 text-slate-600">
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

      {/* FAQ */}
      <section className="relative overflow-hidden bg-[#fffaf4] py-20 sm:py-24 lg:py-28">
            {/* Background decoration */}
            <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-orange-200/30 blur-[100px]" />
            <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-amber-100/50 blur-[110px]" />
      
            <div className="relative mx-auto max-w-375 px-4 sm:px-6 lg:px-8">
              {/* Section heading */}
              <div className="mb-8 max-w-4xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-sm font-bold text-[#c96a16] shadow-sm">
                  <HelpCircle size={16} />
                  Got questions?
                </div>
      
                <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  Questions about our home services
                </h2>
              </div>
      
              {/* FAQ accordion */}
              <div className="mx-auto max-w-375 space-y-4">
                {faqs.map((faq, index) => {
                  const isOpen = openIndex === index;
      
                  return (
                    <div
                      key={faq.question}
                      className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                        isOpen
                          ? "border-orange-200 shadow-[0_12px_35px_rgba(234,120,22,0.09)]"
                          : "border-slate-200/80 shadow-[0_3px_12px_rgba(15,23,42,0.025)] hover:border-orange-200 hover:shadow-md"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? null : index)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-7 sm:py-6"
                      >
                        <span className="flex items-center gap-4">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors ${
                              isOpen
                                ? "bg-orange-500 text-white"
                                : "bg-orange-50 text-[#d97706]"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
      
                          <span
                            className={`text-base font-bold leading-7 sm:text-lg ${
                              isOpen ? "text-[#c96a16]" : "text-slate-800"
                            }`}
                          >
                            {faq.question}
                          </span>
                        </span>
      
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                            isOpen
                              ? "rotate-180 bg-orange-100 text-orange-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <ChevronDown size={19} />
                        </span>
                      </button>
      
                      <div
                        className={`grid transition-all duration-300 ease-in-out ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="ml-17 mr-5 border-t border-orange-100/80 pb-6 pt-4 sm:ml-21 sm:mr-7">
                            <p className="text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
      
            </div>
          </section>

    </main>
  );
}