import { useEffect, useState } from "react";
import { partnerUrl } from "@shared/lib/urls";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  FadeIn,
  FaqRevealItem,
  FaqRevealList,
  ScrollCard,
  SplitTextHeading,
  StepReveal,
} from "@/components/user/motion-primitives";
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
      { property: "og:url", content: "https://services.odynow.com/partner" },
    ],
    links: [{ rel: "canonical", href: "https://services.odynow.com/partner" }],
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
  ways: "/become-partner/two-ways-to-work-with-odynow.webp",
  who: "/become-partner/who-can-join-odynow.webp",
  join: "/become-partner/become-a-partner-of-odynow.webp",
  why: "/become-partner/why-do-professionals-go-for-odynow.webp",
};

// The sticky panel follows one work order through four stages as you scroll.
const panels = [
  {
    id: "ways",
    img: IMG.ways,
    alt: "Two ways to work with OdyNow",
    status: "Requested",
  },
  {
    id: "who",
    img: IMG.who,
    alt: "Who can join OdyNow",
    status: "Scheduled",
  },
  {
    id: "how-it-works",
    img: IMG.join,
    alt: "Become a partner of OdyNow",
    status: "On site",
  },
  {
    id: "why",
    img: IMG.why,
    alt: "Why do professionals go for OdyNow",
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
      "@id": "https://services.odynow.com/#organization",
      name: "OdyNow",
      url: "https://services.odynow.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://services.odynow.com/logo.png",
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
      "@id": "https://services.odynow.com/partner#webpage",
      url: "https://services.odynow.com/partner",
      name: "Become a OdyNow Partner: Home Service Jobs in Your Area",
      description:
        "Join OdyNow as an AC technician, plumber, electrician, cleaner or painter in Rudrapur. Get bookings from customers nearby and manage every job in one app.",
      isPartOf: { "@id": "https://services.odynow.com/#website" },
      about: { "@id": "https://services.odynow.com/#organization" },
      mainEntity: { "@id": "https://services.odynow.com/partner#trades" },
      breadcrumb: { "@id": "https://services.odynow.com/partner#breadcrumb" },
      inLanguage: "en-IN",
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://services.odynow.com/partner#breadcrumb",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://services.odynow.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Become a Partner",
          item: "https://services.odynow.com/partner",
        },
      ],
    },
    {
      "@type": "ItemList",
      "@id": "https://services.odynow.com/partner#trades",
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
      "@id": "https://services.odynow.com/partner#faq",
      isPartOf: { "@id": "https://services.odynow.com/partner#webpage" },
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


/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */
const inlineLink =
  "font-semibold text-[#1E37D4] underline decoration-2 underline-offset-4 hover:text-[#162B9E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B49F8]";

const primaryBtn =
  "inline-flex items-center gap-2 rounded-lg bg-[#2B49F8] px-6 py-3.5 font-bold text-white shadow-[0_3px_0_#162B9E] transition active:translate-y-[2px] active:shadow-[0_1px_0_#162B9E] hover:bg-[#1E37D4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B49F8]";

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
            <SplitTextHeading
              as="h1"
              text="Partner with OdyNow and get more home service jobs in Rudrapur"
              highlightWords={["OdyNow", "Rudrapur"]}
              className="ps-head text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.4rem]"
            />
            <FadeIn delay={0.22}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#3d5168]">
                Air conditioning technicians, plumbers, electricians, cleaners,
                painters and pest control workers Get jobs from customers around
                you. Manage all your jobs in one app.
              </p>
            </FadeIn>
            <FadeIn
              delay={0.34}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4"
            >
              <a href="#partner-application" className={primaryBtn}>
                Become a Partner
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link to="/contact-us" className={inlineLink}>
                Speak with our team
              </Link>
            </FadeIn>
          </div>

          <FadeIn delay={0.2} className="relative mx-auto w-full max-w-full">
            <img
              src={`/become-partner.webp`}
              alt="Technician preparing tools for a service call"
              className="rounded-2xl"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </FadeIn>
        </div>

        <dl className="mx-auto grid max-w-7xl grid-cols-3 border-t border-[#d5dee8] px-4 sm:px-6 lg:px-8">
          {stats.map((n, i) => (
            <ScrollCard
              key={n.v}
              variant="pop"
              delay={i * 0.09}
              className={`py-6 ${i > 0 ? "md:border-l md:pl-8" : ""} border-[#d5dee8]`}
            >
              <dt className="ps-head text-3xl font-extrabold">{n.k}</dt>
              <dd className="mt-1 text-sm text-[#5b7089]">{n.v}</dd>
            </ScrollCard>
          ))}
        </dl>
      </section>

      {/* SPLIT: sticky image on the left, content on the right */}
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[5fr_6fr] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-6 h-[calc(100vh-10rem)] py-25">
            <div className="relative h-full overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-[#d5dee8]/80">
              {panels.map((p, i) => (
                <img
                  key={p.id}
                  src={p.img}
                  alt={p.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className={`absolute inset-0 h-full w-full scale-[1.22] object-cover transition-opacity duration-700 ${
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
                        i <= active ? "bg-[#2B49F8]" : "bg-[#d5dee8]"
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
            <div className="mb-8 h-64 overflow-hidden rounded-2xl bg-white ring-1 ring-[#d5dee8]/80 lg:hidden">
              <img
                src={IMG.ways}
                alt="Two ways to work with OdyNow"
                className="h-full w-full scale-[1.22] object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <SplitTextHeading
              as="h2"
              text="Two ways to work with OdyNow"
              highlightWords={["OdyNow"]}
              className="ps-head text-3xl font-extrabold md:text-4xl"
            />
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
            <ul className="mt-10 divide-y divide-[#d5dee8] border-y border-[#d5dee8] overflow-x-clip">
              {ways.map(
                (
                  { icon: Icon, title, description, listTitle, items, ctas },
                  index,
                ) => (
                  <li key={title} className="py-5">
                    <ScrollCard
                      variant="slide-right"
                      delay={(index % 3) * 0.1}
                      className="flex gap-4"
                    >
                      <Icon
                        className="mt-1 h-6 w-6 shrink-0 text-[#1E37D4]"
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
                            cta.internal === true ? (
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
                    </ScrollCard>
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
            <div className="mb-8 h-64 overflow-hidden rounded-2xl bg-white ring-1 ring-[#d5dee8]/80 lg:hidden">
              <img
                src={IMG.who}
                alt="Who can join OdyNow"
                className="h-full w-full scale-[1.22] object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <SplitTextHeading
              as="h2"
              text="Who can join OdyNow"
              highlightWords={["OdyNow"]}
              className="ps-head text-3xl font-extrabold md:text-4xl"
            />
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#3d5168]">
              We're looking for skilled professionals and service businesses in
              Rudrapur who do these jobs:
            </p>
            <div className="mt-10 flex justify-between gap-4 text-sm font-semibold text-[#5b7089]">
              <span>Trade</span>
              <span>Example jobs you'd get</span>
            </div>
            <ul className="mt-2 divide-y divide-[#d5dee8] border-y border-[#d5dee8]">
              {partnerTypes.map((t, index) => (
                <li key={t.title} className="py-4">
                  <ScrollCard
                    variant="lift"
                    delay={(index % 4) * 0.06}
                    className="flex justify-between gap-4"
                  >
                    <span className="ps-head font-extrabold">{t.title}</span>
                    <span className="max-w-[55%] text-right leading-relaxed text-[#3d5168]">
                      {t.description}
                    </span>
                  </ScrollCard>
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
            <div className="mb-8 h-64 overflow-hidden rounded-2xl bg-white ring-1 ring-[#d5dee8]/80 lg:hidden">
              <img
                src={IMG.join}
                alt="Become a partner of OdyNow"
                className="h-full w-full scale-[1.22] object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <SplitTextHeading
              as="h2"
              text="Become a partner of OdyNow"
              highlightWords={["partner", "OdyNow"]}
              className="ps-head text-3xl font-extrabold md:text-4xl"
            />
            <ol className="mt-10 space-y-0 overflow-x-clip">
              {steps.map((s, i) => (
                <StepReveal
                  key={s.number}
                  index={i}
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
                </StepReveal>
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
            <div className="mb-8 h-64 overflow-hidden rounded-2xl bg-white ring-1 ring-[#d5dee8]/80 lg:hidden">
              <img
                src={IMG.why}
                alt="Why do professionals go for OdyNow"
                className="h-full w-full scale-[1.22] object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <SplitTextHeading
              as="h2"
              text="Why do professionals go for OdyNow"
              highlightWords={["OdyNow"]}
              className="ps-head text-3xl font-extrabold md:text-4xl"
            />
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
      <section className="relative overflow-hidden bg-[#f6f8ff] py-20 sm:py-24 lg:py-28">
        <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-blue-200/30 blur-[100px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-amber-100/50 blur-[110px]" />

        <div className="relative mx-auto max-w-375 px-4 sm:px-6 lg:px-8">
          <FadeIn className="mb-8 max-w-5xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-bold text-[#1E37D4] shadow-sm">
              <HelpCircle size={16} />
              Got questions?
            </div>
            <SplitTextHeading
              as="h2"
              text="Questions about becoming a OdyNow partner"
              highlightWords={["OdyNow", "partner"]}
              className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
            />
          </FadeIn>

          <FaqRevealList className="mx-auto max-w-375 space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <FaqRevealItem key={faq.question} index={index}>
                  <div
                    className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                      isOpen
                        ? "border-blue-200 shadow-[0_12px_35px_rgba(43,73,248,0.09)]"
                        : "border-slate-200/80 shadow-[0_3px_12px_rgba(15,23,42,0.025)] hover:border-blue-200 hover:shadow-md"
                    }`}
                  >
                  <button
                    type="button"
                    onClick={() => {
                      setOpenIndex(isOpen ? null : index);
                    }}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-7 sm:py-6"
                  >
                    <span className="flex items-center gap-4">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors ${
                          isOpen
                            ? "bg-blue-600 text-white"
                            : "bg-blue-50 text-[#1E37D4]"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`text-base font-bold leading-7 sm:text-lg ${
                          isOpen ? "text-[#1E37D4]" : "text-slate-800"
                        }`}
                      >
                        {faq.question}
                      </span>
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen
                          ? "rotate-180 bg-blue-100 text-blue-700"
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
                      <div className="ml-17 mr-5 border-t border-blue-100/80 pb-6 pt-4 sm:ml-21 sm:mr-7">
                        <p className="text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                  </div>
                </FaqRevealItem>
              );
            })}
          </FaqRevealList>
        </div>
      </section>

     
    </div>
  );
}

