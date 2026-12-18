import { ReactNode, useEffect, useState } from "react";
import { partnerUrl } from "@shared/lib/urls";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Wrench,
} from "lucide-react";

export const Route = createFileRoute("/_user/partner")({
  head: () => ({
    meta: [
      { title: "Become a OdyNow Partner: Home Service Jobs in Your Area" },
      {
        name: "description",
        content:
          "Join OdyNow as an AC technician, plumber, electrician, cleaner or painter in Rudrapur. Get bookings from customers nearby and manage every job in one app.",
      },
      {
        name: "keywords",
        content:
          "OdyNow partner, home service partner, AC technician jobs, plumber bookings, electrician jobs, cleaning business, painting contractor",
      },
      {
        property: "og:title",
        content: "Grow Your Home Service Business with OdyNow",
      },
      {
        property: "og:description",
        content:
          "Join OdyNow to receive nearby service bookings and manage your jobs, team and payments in one place.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://hovisu.com/partner" },
    ],
    links: [{ rel: "canonical", href: "https://hovisu.com/partner" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(jsonLd),
      },
    ],
  }),
  component: BecomePartnerPage,
});

const IMG = {
  hero: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80",
  story:
    "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1200&q=80",
  team: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1200&q=80",
};

// The sticky panel follows one work order through four stages as you scroll.
const panels = [
  {
    id: "ways",
    img: IMG.story,
    alt: "Service crew planning a job on site",
    status: "Requested",
  },
  {
    id: "who",
    img: IMG.hero,
    alt: "Technician checking equipment on site",
    status: "Scheduled",
  },
  {
    id: "how-it-works",
    img: IMG.team,
    alt: "Technician preparing tools for a service call",
    status: "On site",
  },
  {
    id: "why",
    img: IMG.story,
    alt: "Crew finishing a job and signing off",
    status: "Paid",
  },
];

const stats = [
  { k: "500+", v: "trusted pros" },
  { k: "10K+", v: "customers served" },
  { k: "4.8", v: "Average rating of service" },
];

const partnerTypes = [
  {
    title: "AC technician",
    description: "AC repair, servicing, gas refilling, installation",
  },
  {
    title: "Plumber",
    description:
      "Tap repair, leakage repair, drain cleaning, bathroom fittings",
  },
  {
    title: "Electrician",
    description: "Fan and light installation, switchboards, wiring faults",
  },
  {
    title: "Cleaning professional or team",
    description: "Full home deep cleaning, kitchen, bathroom, sofa",
  },
  {
    title: "Painter or painting contractor",
    description: "Interior and exterior painting",
  },
  {
    title: "Pest control professional",
    description: "Cockroach control, termite and bed bug treatment",
  },
];

const ways = [
  {
    icon: Wrench,
    title: "For individual technicians and professionals",
    description:
      "If you're an AC technician, plumber, electrician, cleaner, painter or pest control professional, OdyNow helps you fill your diary with jobs close to where you work. Customers book through the app and see the price up front, so you don't spend the visit arguing about the bill. You choose your working hours and areas [confirm this matches how assignment works].",
    listTitle: "What you get as a partner:",
    items: [
      "Bookings from verified customers in your area",
      "Job details, timing and address in the partner app",
      "A clear record of every job and every payment",
      "[Payout schedule, for example weekly payouts to your bank account]",
      "[Training, insurance or other support, only if you offer it]",
    ],
    ctas: [{ label: "Join as a Professional", href: "#partner-application" }],
  },
  {
    icon: BriefcaseBusiness,
    title: "For home service businesses",
    description:
      "If you run an AC repair company, a plumbing or electrical contractor, or a cleaning business, OdyNow does two jobs for you. It brings in bookings from customers nearby, and it gives you field service management software to run the work: job scheduling, technician dispatch, job tracking, invoicing and payments in one place. You stop juggling a phone, a notebook and a WhatsApp group to know who is where.",
    listTitle: "What the software helps you do:",
    items: [
      "Schedule jobs and assign them to the right technician",
      "See where each job stands, from booking to completion",
      "Send invoices and collect payments",
      "Keep customer and job history in one place",
    ],
    ctas: [
      { label: "Grow Your Business with OdyNow", href: "#partner-application" },
      { label: "Book a Demo", href: "/contact-us", internal: true },
    ],
  },
];

const steps = [
  {
    number: "01",
    description:
      "Register online providing your name, phone number, trade and work area.",
  },
  {
    number: "02",
    description:
      "Send your documents for verification. [e.g Aadhar, PAN & bank detail]",
  },
  {
    number: "03",
    description:
      "Full verification and [skill check / onboarding call / training session]",
  },
  { number: "04", description: "Start making reservations via partner app." },
];

const faqs = [
  {
    question: "How do I become a OdyNow partner?",
    answer:
      "Register on the Become a Partner page with your name, phone number, trade and work area, then upload your documents for verification. Once you're approved, you start getting bookings in the partner app.",
  },
  {
    question: "How much can I earn as a OdyNow partner?",
    answer:
      "Your earnings depend on your trade, how many jobs you take and the areas you cover.",
  },
  {
    question: "Can I choose my own working hours?",
    answer:
      'Yes. You set the days, hours and areas you\'re available, and you only get jobs inside them.',
  },
  {
    question: "How many jobs will I get on OdyNow?",
    answer:
      "The number of jobs depends on demand in your area, the trades you cover, your availability and your customer ratings. Partners with good ratings and wider availability tend to get more bookings.",
  },
  {
    question: "Can a company with several technicians join OdyNow?",
    answer:
      "Yes. Service businesses can join as partners, take bookings for their team, and use OdyNow's field service management tools to schedule jobs, assign technicians and track payments.",
  },
  {
    question: "What is field service management software?",
    answer:
      "Field service management software helps a home service business run its work on site: scheduling jobs, sending technicians, tracking each job's progress, and handling invoices and payments. OdyNow includes these tools for its business partners.",
  },
  {
    question: "Do you have to have your own tools and equipment?”",
    answer:
      "Yeah, partners have their own tools. - OdyNow will provide [Uniform / ID card / kit] on approval.",
  },
  {
    question: "In which cities is OdyNow looking for partners?",
    answer:
      "Now, OdyNow is taking partners in Rudrapur. Even if you don’t see your area listed, sign up and we’ll contact you when we expand there. Rudrapur.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://hovisu.com/#organization",
      name: "OdyNow",
      url: "https://hovisu.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://hovisu.com/logo.png",
      },
      description:
        "OdyNow connects customers with verified home service professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control. It also gives service businesses field service management tools to run their bookings, technicians and payments.",
      areaServed: {
        "@type": "City",
        name: "Rudrapur",
        containedInPlace: {
          "@type": "State",
          name: "Uttarakhand",
        },
      },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "odynow01@gmail.com",
        url: "https://hovisu.com/contact-us",
        areaServed: "IN",
        availableLanguage: ["English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://hovisu.com/#website",
      url: "https://hovisu.com/",
      name: "OdyNow",
      publisher: { "@id": "https://hovisu.com/#organization" },
      inLanguage: "en-IN",
    },
    {
      "@type": "WebPage",
      "@id": "https://hovisu.com/partner#webpage",
      url: "https://hovisu.com/partner",
      name: "Become a OdyNow Partner: Home Service Jobs in Your Area",
      description:
        "Join OdyNow as an AC technician, plumber, electrician, cleaner or painter in Rudrapur. Get bookings from customers nearby and manage every job in one app.",
      isPartOf: { "@id": "https://hovisu.com/#website" },
      about: { "@id": "https://hovisu.com/#organization" },
      mainEntity: { "@id": "https://hovisu.com/partner#trades" },
      breadcrumb: { "@id": "https://hovisu.com/partner#breadcrumb" },
      inLanguage: "en-IN",
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://hovisu.com/partner#breadcrumb",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://hovisu.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Become a Partner",
          item: "https://hovisu.com/partner",
        },
      ],
    },
    {
      "@type": "ItemList",
      "@id": "https://hovisu.com/partner#trades",
      name: "Trades that can join OdyNow as partners",
      numberOfItems: partnerTypes.length,
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      itemListElement: partnerTypes.map((trade, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Occupation",
          name: trade.title,
          description: trade.description,
          occupationLocation: {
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
      "@id": "https://hovisu.com/partner#faq",
      isPartOf: { "@id": "https://hovisu.com/partner#webpage" },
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

const serviceOptions = [
  "AC repair and service",
  "Plumbing",
  "Electrical work",
  "Deep cleaning",
  "House painting",
  "Multiple services",
  "Other home services",
];

const inputClass =
  "mt-2 min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-orange-200 focus:border-orange-400 focus:ring-4 focus:ring-orange-100";

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */
const inlineLink =
  "font-semibold text-[#b85f00] underline decoration-2 underline-offset-4 hover:text-[#8f4800] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8c00]";

const primaryBtn =
  "inline-flex items-center gap-2 rounded-lg bg-[#ff8c00] px-6 py-3.5 font-bold text-[#0e2238] shadow-[0_3px_0_#b85f00] transition active:translate-y-[2px] active:shadow-[0_1px_0_#b85f00] hover:bg-[#ff9d26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e2238]";

function BecomePartnerPage() {
  const [active, setActive] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-panel]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.target instanceof HTMLElement) {
            setActive(Number(e.target.dataset.panel));
          }
        }
      },
      { rootMargin: "-40% 0px -50% 0px" },
    );
    for (const el of els) {
      io.observe(el);
    }
    return () => {
      io.disconnect();
    };
  }, []);

  return (
    <div
      className="min-h-screen bg-[#f3f6f9] text-[#0e2238] antialiased"
      style={{ fontFamily: "'Figtree', system-ui, sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;600;700&display=swap');
        .ps-head { font-family: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif; letter-spacing: -0.02em; }
        .ps-grid {
          background-image:
            linear-gradient(to right, rgba(14,34,56,.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(14,34,56,.06) 1px, transparent 1px);
          background-size: 32px 32px;
        }
      `}</style>

      {/* HERO */}
      <section className="ps-grid border-b border-[#d5dee8]">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:py-24">
          <div>
            <h1 className="ps-head text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-[3.4rem]">
              Partner with OdyNow and get more home service jobs in Rudrapur
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#3d5168]">
              Air conditioning technicians, plumbers, electricians, cleaners,
              painters and pest control workers Get jobs from customers around
              you. Manage all your jobs in one app.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="#partner-application" className={primaryBtn}>
                Become a Partner
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link to="/contact-us" className={inlineLink}>
                Speak with our team
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-full">
            <img
              src={`/become-partner.webp`}
              alt="Technician preparing tools for a service call"
              className="rounded-2xl"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        </div>

        <dl className="mx-auto grid max-w-7xl grid-cols-3 border-t border-[#d5dee8] px-4 sm:px-6 lg:px-8">
          {stats.map((n, i) => (
            <div
              key={n.v}
              className={`py-6 ${i > 0 ? "md:border-l md:pl-8" : ""} border-[#d5dee8]`}
            >
              <dt className="ps-head text-3xl font-extrabold">{n.k}</dt>
              <dd className="mt-1 text-sm text-[#5b7089]">{n.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* SPLIT: sticky image on the left, content on the right */}
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[5fr_6fr] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-6 h-[calc(100vh-10rem)] py-25">
            <div className="relative h-full overflow-hidden rounded-2xl bg-[#0e2238] shadow-xl">
              {panels.map((p, i) => (
                <img
                  key={p.id}
                  src={p.img}
                  alt={p.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                    active === i ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
              <div className="absolute inset-x-5 bottom-5 rounded-xl bg-white/95 p-4 shadow-xl backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <span className="ps-head font-extrabold">
                    Work order #1042
                  </span>
                  <span
                    className="rounded-full bg-[#0e2238] px-3 py-1 text-xs font-bold text-white"
                    aria-live="polite"
                  >
                    {panels[active].status}
                  </span>
                </div>
                <div
                  className="mt-3 grid grid-cols-4 gap-1.5"
                  aria-hidden="true"
                >
                  {panels.map((p, i) => (
                    <span
                      key={p.id}
                      className={`h-1.5 rounded-full transition-colors duration-500 ${
                        i <= active ? "bg-[#ff8c00]" : "bg-[#d5dee8]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div>
          {/* Two ways */}
          <section data-panel="0" id="ways" className="py-16 lg:py-28">
            <img
              src={IMG.story}
              alt="Service crew planning a job on site"
              className="mb-8 h-64 w-full rounded-2xl object-cover lg:hidden"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <h2 className="ps-head text-3xl font-extrabold md:text-4xl">
              Two ways to work with OdyNow
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#3d5168]">
              You're good at the job. The bit that consumes your week is getting
              the next customer, remembering every appointment, chasing
              payments. OdyNow sends you jobs from homes nearby, shows you the
              job details before you take it on and keeps a record of everything
              you've done. Whether you work alone or lead a team of technicians,
              you can get involved in a few steps.
            </p>
            <p className="mt-4 text-lg">
              <a href="#partner-application" className={inlineLink}>
                Register as a professional →
              </a>
            </p>
            <ul className="mt-10 divide-y divide-[#d5dee8] border-y border-[#d5dee8]">
              {ways.map(
                ({
                  icon: Icon,
                  title,
                  description,
                  listTitle,
                  items,
                  ctas,
                }) => (
                  <li key={title} className="flex gap-4 py-5">
                    <Icon
                      className="mt-1 h-6 w-6 shrink-0 text-[#b85f00]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="ps-head text-lg font-extrabold">
                        {title}
                      </h3>
                      <p className="mt-1 max-w-lg leading-relaxed text-[#3d5168]">
                        {description}
                      </p>
                      <p className="mt-4 font-bold">{listTitle}</p>
                      <ul className="mt-2 space-y-2">
                        {items.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-[#3d5168]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-5 w-5 shrink-0 text-[#137a3a]"
                              aria-hidden="true"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                        {ctas.map((cta) =>
                          cta.internal ? (
                            <Link
                              key={cta.label}
                              to={cta.href}
                              className={inlineLink}
                            >
                              {cta.label}
                            </Link>
                          ) : (
                            <a
                              key={cta.label}
                              href={cta.href}
                              className={inlineLink}
                            >
                              {cta.label}
                            </a>
                          ),
                        )}
                      </div>
                    </div>
                  </li>
                ),
              )}
            </ul>
          </section>

          {/* Who can join */}
          <section
            data-panel="1"
            id="who"
            className="border-t border-[#d5dee8] py-16 lg:py-28"
          >
            <img
              src={IMG.hero}
              alt="Technician checking equipment on site"
              className="mb-8 h-64 w-full rounded-2xl object-cover lg:hidden"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <h2 className="ps-head text-3xl font-extrabold md:text-4xl">
              Who can join OdyNow
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#3d5168]">
              We're looking for skilled professionals and service businesses in
              Rudrapur who do these jobs:
            </p>
            <div className="mt-10 flex justify-between gap-4 text-sm font-semibold text-[#5b7089]">
              <span>Trade</span>
              <span>Example jobs you'd get</span>
            </div>
            <ul className="mt-2 divide-y divide-[#d5dee8] border-y border-[#d5dee8]">
              {partnerTypes.map((t) => (
                <li key={t.title} className="flex justify-between gap-4 py-4">
                  <span className="ps-head font-extrabold">{t.title}</span>
                  <span className="max-w-[55%] text-right leading-relaxed text-[#3d5168]">
                    {t.description}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-xl text-[#3d5168]">
              You'll need [list the requirements, for example: at least 1 year
              of experience in your trade, a smartphone, a valid ID such as
              Aadhaar, and your own basic tools].
            </p>
          </section>

          {/* How joining works */}
          <section
            data-panel="2"
            id="partner-application"
            className="scroll-mt-4 border-t border-[#d5dee8] py-16 lg:py-28"
          >
            <img
              src={IMG.team}
              alt="Technician preparing tools for a service call"
              className="mb-8 h-64 w-full rounded-2xl object-cover lg:hidden"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <h2 className="ps-head text-3xl font-extrabold md:text-4xl">
              Become a partner of OdyNow
            </h2>
            <ol className="mt-10 space-y-0">
              {steps.map((s, i) => (
                <li
                  key={s.number}
                  className="relative flex gap-5 pb-9 last:pb-0"
                >
                  {i < steps.length - 1 && (
                    <span
                      className="absolute left-4.25 top-10 h-[calc(100%-2.5rem)] w-px bg-[#c5d2e0]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="ps-head z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0e2238] font-extrabold text-white">
                    {i + 1}
                  </span>
                  <p className="max-w-md pt-1 leading-relaxed text-[#3d5168]">
                    {s.description}
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-10 max-w-xl text-[#3d5168]">
              [Add how long the approval usually takes, e.g. “Most partners are
              approved within X working days.”]
            </p>
            <p className="mt-8">
              <a href={`${partnerUrl}/signup`} className={primaryBtn}>
                Start Registration
                <ArrowRight className="h-4 w-4" />
              </a>
            </p>
          </section>

          {/* Why professionals go for OdyNow */}
          <section
            data-panel="3"
            id="why"
            className="border-t border-[#d5dee8] py-16 lg:py-28"
          >
            <img
              src={IMG.story}
              alt="Crew finishing a job and signing off"
              className="mb-8 h-64 w-full rounded-2xl object-cover lg:hidden"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <h2 className="ps-head text-3xl font-extrabold md:text-4xl">
              Why do professionals go for OdyNow
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#3d5168]">
              The customer knows the price before they book so that conversation
              at the door is easier for you. Every booking has the customer
              details and the job, so you know what you are going into. The more
              jobs you do and the better ratings you get the more of a track
              record you build up that can help you get more work over time. If
              you charge a commission or joining fee, state it here.
            </p>
            <p className="mt-8 text-lg">
              Ready to take more jobs?{" "}
              <a href="#partner-application" className={inlineLink}>
                Become a Partner →
              </a>
            </p>
          </section>
        </div>
      </div>

      {/* FAQ */}
      <section className="relative overflow-hidden bg-[#fffaf4] py-20 sm:py-24 lg:py-28">
        <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-orange-200/30 blur-[100px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-amber-100/50 blur-[110px]" />

        <div className="relative mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-5xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-sm font-bold text-[#c96a16] shadow-sm">
              <HelpCircle size={16} />
              Got questions?
            </div>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Questions about becoming a{" "}
              <span className="text-[#e87916]">OdyNow partner</span>
            </h2>
          </div>

          <div className="mx-auto max-w-[1500px] space-y-4">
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
                      <div className="ml-[4.25rem] mr-5 border-t border-orange-100/80 pb-6 pt-4 sm:ml-[5.25rem] sm:mr-7">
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

     
    </div>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}
      {required && <span className="ml-1 text-orange-600">*</span>}
      {children}
    </label>
  );
}
