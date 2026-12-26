import { authClient } from "@shared/lib/auth-client";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  FadeIn,
  FaqRevealItem,
  FaqRevealList,
  ScrollCard,
  SplitTextHeading,
  StepReveal,
} from "@/components/user/motion-primitives";
// import { createPageSeoHead } from "@/lib/seo";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
} from "lucide-react";

export const Route = createFileRoute("/_user/about-us")({
  component: AboutUsPage,
  head: () => ({
    meta: [
      {
        title:
          "Home Services in Rudrapur: AC Repair, Plumber, Electrician | OdyNow",
      },
      {
        name: "description",
        content:
          "Book verified AC repair, plumbers, electricians, deep cleaning, painting and pest control in Rudrapur. See the price before you confirm. Same-day slots available.",
      },
      {
        name: "keywords",
        content:
          "field service management software, FSM software, job scheduling software, dispatch software, technician scheduling app, work order management, estimates and invoicing software, HVAC software, plumbing software, electrical software, cleaning software",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "OdyNow" },
      { property: "og:locale", content: "en_IN" },
      { property: "og:url", content: "https://services.odynow.com/" },
      { property: "og:image", content: "https://services.odynow.com/about.png" },
      {
        property: "og:title",
        content: "About OdyNow | Home Services in Rudrapur",
      },
      {
        property: "og:description",
        content:
          "Book verified AC repair, plumbing, electrical, cleaning, painting and pest control professionals in Rudrapur. See the price before you confirm.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://services.odynow.com/about.png" },
      {
        name: "twitter:image:alt",
        content: "OdyNow verified home service professionals at your doorstep",
      },
      {
        name: "twitter:title",
        content: "About OdyNow | Home Services in Rudrapur",
      },
      {
        name: "twitter:description",
        content:
          "Book verified AC repair, plumbing, electrical, cleaning, painting and pest control professionals in Rudrapur. See the price before you confirm.",
      },
    ],
    links: [{ rel: "canonical", href: "https://services.odynow.com/about-us" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(aboutJsonLd),
      },
    ],
  }),
});

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */
const IMG = {
  story: "/about-us/why-we-started-ddynow.webp",
  features:
    "/about-us/one-platform-for-homes-and-the-people-who-look-after-them.webp",
  howItWorks:
    "/about-us/how-we-check-every-professional-before-they-reach-your-door.webp",
  switching:
    "/about-us/what-you-can-expect-when-you-book-with-odyNow.webp",
};

// The sticky panel follows one work order through four stages as you scroll.
const panels = [
  {
    id: "story",
    img: IMG.story,
    alt: "Why we started OdyNow",
    status: "Requested",
    cutout: false,
  },
  {
    id: "features",
    img: IMG.features,
    alt: "One platform for homes and the people who look after them",
    status: "Scheduled",
    cutout: false,
  },
  {
    id: "how-it-works",
    img: IMG.howItWorks,
    alt: "How we check every professional before they reach your door",
    status: "On site",
    cutout: true,
  },
  {
    id: "switching",
    img: IMG.switching,
    alt: "What you can expect when you book with OdyNow",
    status: "Paid",
    cutout: false,
  },
];

const aboutFaqs = [
  {
    question: "What is OdyNow?",
    answer:
      "OdyNow is a home services platform based in Rudrapur where you can book verified professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control. It also gives service businesses field service management tools to run their bookings, technicians and payments.",
  },
  {
    question: "Is OdyNow safe to use?",
    answer:
      "Yes. Every professional is verified before they can take bookings, you see who is coming before the visit, and every job is logged against the professional who did it.",
  },
  {
    question: "How does OdyNow check its professionals?",
    answer:
      "OdyNow checks the ID, background and skills of every professional before they can take bookings. Customer ratings after each job then show us who keeps doing good work.",
  },
  {
    question: "Does OdyNow charge hidden fees?",
    answer:
      "No. Every service shows its price before you confirm the booking.",
  },
  {
    question:
      "How is OdyNow different from calling a local plumber or electrician?",
    answer:
      "With OdyNow, you see the price and the professional's name before you book, and the professional has been verified. You can also follow the job from request to payment instead of chasing someone by phone.",
  },
  {
    question: "How many professionals work with OdyNow?",
    answer:
      "More than 500 verified professionals take bookings on OdyNow, and they hold an average service rating of 4.8.",
  },
  {
    question: "Where is OdyNow based and which cities does it serve?",
    answer: "OdyNow currently serves Rudrapur, Uttarakhand.",
  },
  {
    question: "Can a service business use OdyNow?",
    answer:
      "Yes. AC technicians, plumbers, electricians, cleaning companies and painting contractors can join as partners to get bookings from customers nearby and manage their jobs with OdyNow's field service management tools.",
  },
  {
    question: "How do I contact OdyNow?",
    answer: "Use the Contact Us page, email [odynow01@gmail.com].",
  },
];

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    // 1. OdyNow organization
    {
      "@type": "Organization",
      "@id": "https://services.odynow.com/#organization",
      name: "OdyNow",
      url: "https://services.odynow.com/",
      logo: {
        "@type": "ImageObject",
        // Replace with your actual logo path
        url: "https://services.odynow.com/logo.png",
      },
      description:
        "OdyNow is a home services and field service management platform that connects customers with verified professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control, while helping service businesses manage bookings, technicians and payments.",
      foundingDate: "2026",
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
      // Add only your actual social profile URLs:
    
    },

    // 2. Website
    {
      "@type": "WebSite",
      "@id": "https://services.odynow.com/#website",
      url: "https://services.odynow.com/",
      name: "OdyNow",
      publisher: {
        "@id": "https://services.odynow.com/#organization",
      },
      inLanguage: "en-IN",
    },

    // 3. About Us page
    {
      "@type": "AboutPage",
      "@id": "https://services.odynow.com/about-us#webpage",
      url: "https://services.odynow.com/about-us",
      name: "About OdyNow | Trusted Home Services in Rudrapur",
      description:
        "Learn about OdyNow, a home services platform connecting customers in Rudrapur with verified professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control. OdyNow also helps service businesses manage bookings, technicians and payments.",
      isPartOf: {
        "@id": "https://services.odynow.com/#website",
      },
      about: {
        "@id": "https://services.odynow.com/#organization",
      },
      mainEntity: {
        "@id": "https://services.odynow.com/#software",
      },
      breadcrumb: {
        "@id": "https://services.odynow.com/about-us#breadcrumb",
      },
      primaryImageOfPage: {
        "@type": "ImageObject",
        // Replace with your actual About page image
        url: "https://services.odynow.com/about.png",
      },
      inLanguage: "en-IN",
    },

    // 4. Breadcrumbs
    {
      "@type": "BreadcrumbList",
      "@id": "https://services.odynow.com/about-us#breadcrumb",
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
          name: "About Us",
          item: "https://services.odynow.com/about-us",
        },
      ],
    },

    // 5. OdyNow platform
    {
      "@type": "SoftwareApplication",
      "@id": "https://services.odynow.com/#software",
      name: "OdyNow",
      alternateName:
        "OdyNow Home Services and Field Service Management Platform",
      applicationCategory: "BusinessApplication",
      applicationSubCategory:
        "Home Services Booking and Field Service Management",
      operatingSystem: "Web, Android, iOS",
      url: "https://services.odynow.com/",
      image: "https://services.odynow.com/about.png",
      description:
        "OdyNow connects customers with verified home service professionals for AC repair, plumbing, electrical work, deep cleaning, house painting and pest control. It also provides service businesses with tools to manage bookings, technicians, jobs and payments.",
      publisher: {
        "@id": "https://services.odynow.com/#organization",
      },
      audience: [
        {
          "@type": "PeopleAudience",
          audienceType:
            "Homeowners and customers looking for home maintenance and repair services",
        },
        {
          "@type": "BusinessAudience",
          audienceType:
            "AC repair, plumbing, electrical, cleaning, painting and pest control service businesses",
        },
      ],
      featureList: [
        "Book verified home service professionals",
        "AC repair and servicing bookings",
        "Plumbing and leakage repair bookings",
        "Electrical repair and installation bookings",
        "Home deep cleaning bookings",
        "House painting bookings",
        "Pest control bookings",
        "Upfront service pricing",
        "Professional details before booking",
        "Job tracking and booking management",
        "Technician management for service businesses",
        "Payment management for service businesses",
      ],
    },

    // 6. Home services offered
    {
      "@type": "ItemList",
      "@id": "https://services.odynow.com/about-us#services",
      name: "Home Services Available on OdyNow",
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      numberOfItems: 6,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: {
            "@type": "Service",
            name: "AC Repair and Service",
            serviceType:
              "Air conditioning repair, servicing, gas refilling and installation",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: "Rudrapur, Uttarakhand",
          },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: {
            "@type": "Service",
            name: "Plumbing Services",
            serviceType:
              "Tap repair, leakage repair, blocked drains and bathroom fittings",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: "Rudrapur, Uttarakhand",
          },
        },
        {
          "@type": "ListItem",
          position: 3,
          item: {
            "@type": "Service",
            name: "Electrical Services",
            serviceType:
              "Fan and light installation, switchboard repairs and wiring faults",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: "Rudrapur, Uttarakhand",
          },
        },
        {
          "@type": "ListItem",
          position: 4,
          item: {
            "@type": "Service",
            name: "Home Deep Cleaning",
            serviceType: "Full home, kitchen, bathroom and sofa cleaning",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: "Rudrapur, Uttarakhand",
          },
        },
        {
          "@type": "ListItem",
          position: 5,
          item: {
            "@type": "Service",
            name: "House Painting",
            serviceType: "Interior and exterior house painting",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: "Rudrapur, Uttarakhand",
          },
        },
        {
          "@type": "ListItem",
          position: 6,
          item: {
            "@type": "Service",
            name: "Pest Control",
            serviceType: "Cockroach, termite and bed bug control",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: "Rudrapur, Uttarakhand",
          },
        },
      ],
    },

    // 7. FAQs - generated from the same FAQ content displayed on the page
    {
      "@type": "FAQPage",
      "@id": "https://services.odynow.com/about-us#faq",
      isPartOf: {
        "@id": "https://services.odynow.com/about-us#webpage",
      },
      mainEntity: aboutFaqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    },
  ],
};

const features = [
  {
    icon: CalendarCheck,
    title: "For homes in Rudrapur",
    body: "You can book AC repair and servicing, a plumber, an electrician, home deep cleaning, house painting or pest control from one place. Each service shows its price before you confirm. You see who is coming, pick a time that suits you, and follow the job until it's finished. For urgent jobs like a leaking pipe or a tripped circuit, look for a same-day slot.",
    links: [{ label: "Book a Service", to: "/", book: true }],
  },
  {
    icon: BarChart3,
    title: "For service businesses",
    body: "If you run an AC repair, plumbing, electrical, cleaning or painting business, OdyNow brings you bookings from customers near you. The field service management tools keep your jobs, technicians and payments together, so nothing slips through a missed call. It suits a single technician and a growing team alike.",
    links: [
      { label: "Become a Partner", to: "/partner" },
      { label: "Talk to Our Team", to: "/contact-us" },
    ],
  },
];

const services = [
  {
    title: "AC repair and service",
    jobs: "Cooling problems, gas refilling, servicing, installation",
  },
  {
    title: "Plumber",
    jobs: "Tap repair, leakage repair, blocked drains, bathroom fittings",
  },
  {
    title: "Electrician",
    jobs: "Fan and light installation, switchboards, wiring faults",
  },
  { title: "Home deep cleaning", jobs: "Full home, kitchen, bathroom, sofa" },
  { title: "House painting", jobs: "Interior and exterior walls" },
  { title: "Pest control", jobs: "Cockroaches, termites, bed bugs" },
];

const steps = [
  {
    title: "ID verification",
    body: "[for example, Aadhaar and PAN checked against the professional's details]",
  },
  {
    title: "Background check",
    body: "[for example, a police verification or a third-party background check]",
  },
  {
    title: "Skill check",
    body: "[for example, a trade test, proof of past work or a trial job]",
  },
  {
    title: "Training",
    body: "[for example, a session on customer conduct, safety and how OdyNow bookings work]",
  },
];

const expectations = [
  {
    title: "A price you see before you confirm",
    body: "Every service shows its price up front, so the number on your screen is the number you agreed to. If the professional finds more work, they show you the added cost and wait for your approval.",
  },
  {
    title: "Someone you can identify",
    body: "You see the professional's name before the visit, and we keep a record of who did the work.",
  },
  {
    title: "On time, or told in time",
    body: "Urgent jobs can go into a same-day slot. If your professional is running late, you'll hear about it before the slot starts. [Confirm that this is how your app handles delays.]",
  },
  {
    title: "If something isn't right",
    body: '[Write your real policy here, for example: "Tell us within 7 days and we\'ll send a professional back to fix it at no cost." A specific remedy with a time limit builds far more trust than a general promise.]',
  },
];

const numbers = [
  { k: "4.8", v: "average service rating" },
  { k: "10K+", v: "happy customers" },
  { k: "500+", v: "verified professionals" },
];

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */
const inlineLink =
  "font-semibold text-[#1E37D4] underline decoration-2 underline-offset-4 hover:text-[#162B9E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B49F8]";

const primaryBtn =
  "inline-flex items-center gap-2 rounded-lg bg-[#2B49F8] px-6 py-3.5 font-bold text-white shadow-[0_3px_0_#162B9E] transition active:translate-y-[2px] active:shadow-[0_1px_0_#162B9E] hover:bg-[#1E37D4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B49F8]";

function AboutUsPage() {
  const [active, setActive] = useState(0);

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

  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const navigate = useNavigate();

  // Signed in: services list. Signed out: customer registration.
  const handleBookClick = async () => {
    const session = await authClient.getSession();
    await navigate({ to: session.data ? "/services-page" : "/signup" });
  };

  return (
    <div
      className="min-h-screen bg-[#f3f6f9] text-[#0e2238] antialiased"
      style={{ fontFamily: "'Figtree', system-ui, sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;600;700&display=swap');
        .ps-head { font-family: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif; letter-spacing: -0.02em; }
        @keyframes ps-stamp {
          0% { opacity: 0; transform: scale(2.4) rotate(-14deg) }
          60% { opacity: 1; transform: scale(.94) rotate(-8deg) }
          100% { opacity: 1; transform: scale(1) rotate(-8deg) }
        }
        @keyframes ps-line { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        .ps-stamp { opacity: 0; animation: ps-stamp .5s 1.6s cubic-bezier(.2,.9,.3,1.2) forwards }
        .ps-line { transform-origin: left; animation: ps-line 1.2s .3s ease-out both }
        .ps-grid {
          background-image:
            linear-gradient(to right, rgba(14,34,56,.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(14,34,56,.06) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        @media (prefers-reduced-motion: reduce) {
          .ps-stamp { animation: none; opacity: 1; transform: rotate(-8deg) }
          .ps-line { animation: none }
        }
      `}</style>

      {/* ---------------------------------------------------------- */}
      {/* HERO                                                        */}
      {/* ---------------------------------------------------------- */}
      <section className="ps-grid border-b border-[#d5dee8]">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:py-24">
          <div>
            <SplitTextHeading
              as="h1"
              text="About OdyNow: home services you can trust in Rudrapur"
              highlightWords={["OdyNow:", "Rudrapur"]}
              className="ps-head text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.75rem]"
            />
            <FadeIn delay={0.22}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#3d5168]">
                We help homes in Rudrapur book verified professionals for
                repairs, cleaning and maintenance, and we help service businesses
                run their work in one place.
              </p>
            </FadeIn>
            <FadeIn
              delay={0.34}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4"
            >
              <Link
                to="/signup"
                onClick={(e) => {
                  e.preventDefault();
                  void handleBookClick();
                }}
                className={primaryBtn}
              >
                Book a Service
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/partner" className={inlineLink}>
                Become a Partner
              </Link>
            </FadeIn>
          </div>

          {/* Job ticket with a stamp that lands once */}
          <ScrollCard
            variant="pop"
            delay={0.18}
            className="relative mx-auto w-full max-w-full"
          >
            <img
              src="/About.webp"
              alt="Technician checking equipment on site"
              className="rounded-2xl "
            />
          </ScrollCard>
        </div>

        <dl className="mx-auto grid max-w-7xl grid-cols-3 border-t border-[#d5dee8] px-4 sm:px-6 lg:px-8">
          {numbers.map((n, i) => (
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

      {/* ---------------------------------------------------------- */}
      {/* SPLIT: sticky image on the left, story on the right         */}
      {/* ---------------------------------------------------------- */}
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[5fr_6fr] lg:px-8">
        {/* Sticky panel (desktop) */}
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
                  className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
                    p.cutout
                      ? "bg-white object-contain p-4 pb-24"
                      : "scale-[1.22] object-cover"
                  } ${active === i ? "opacity-100" : "opacity-0"}`}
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

        {/* Scrolling content */}
        <div>
          {/* Story */}
          <section data-panel="0" id="story" className="py-16 lg:py-28">
            <div className="mb-8 h-64 overflow-hidden rounded-2xl bg-white ring-1 ring-[#d5dee8]/80 lg:hidden">
              <img
                src={IMG.story}
                alt="Why we started OdyNow"
                className="h-full w-full scale-[1.22] object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <SplitTextHeading
              as="h2"
              text="Why we started OdyNow"
              highlightWords={["OdyNow"]}
              className="ps-head text-3xl font-extrabold md:text-4xl"
            />
            <div className="mt-6 max-w-xl space-y-5 text-lg leading-relaxed text-[#3d5168]">
              <p>
                Most of us have spent a morning calling one plumber after
                another, hoping someone picks up. Then the person who finally
                turns up quotes a price you've never heard before, and you have
                no idea who they are or whether the fix will last.
              </p>
              <p>
                The professionals have their own version of this problem. A good
                electrician or AC technician often runs the whole business from
                a phone and a notebook. Jobs get missed, payments get chased,
                and the work that should be growing the business stays stuck in
                someone's call log.
              </p>
              <p>
                We started OdyNow in 2026 in Rudrapur to fix both problems.
                Customers get verified home service professionals and a clear
                price before they book. Service businesses get bookings from
                people nearby and the tools to manage every job, technician and
                payment.
              </p>
              <p>
                Need something fixed this week?{" "}
                <Link to="/" hash="our-services" className={inlineLink}>
                  Book a verified professional →
                </Link>
              </p>
            </div>
          </section>

          {/* Features */}
          <section
            data-panel="1"
            id="features"
            className="border-t border-[#d5dee8] py-16 lg:py-28"
          >
            <div className="mb-8 h-64 overflow-hidden rounded-2xl bg-white ring-1 ring-[#d5dee8]/80 lg:hidden">
              <img
                src={IMG.features}
                alt="One platform for homes and the people who look after them"
                className="h-full w-full scale-[1.22] object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <SplitTextHeading
              as="h2"
              text="One platform for homes and the people who look after them"
              highlightWords={["homes", "people"]}
              className="ps-head text-3xl font-extrabold md:text-4xl"
            />
            <ul className="mt-10 divide-y divide-[#d5dee8] border-y border-[#d5dee8] overflow-x-clip">
              {features.map(({ icon: Icon, title, body, links }, index) => (
                <li key={title} className="py-5">
                  <ScrollCard
                    variant="slide-right"
                    delay={(index % 4) * 0.08}
                    className="flex gap-4"
                  >
                    <Icon
                      className="mt-1 h-6 w-6 shrink-0 text-[#1E37D4]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="ps-head text-lg font-extrabold">{title}</h3>
                      <p className="mt-1 max-w-lg leading-relaxed text-[#3d5168]">
                        {body}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                        {links.map((l) =>
                          "book" in l ? (
                            <Link
                              key={l.label}
                              to="/signup"
                              onClick={(e) => {
                                e.preventDefault();
                                void handleBookClick();
                              }}
                              className={inlineLink}
                            >
                              {l.label}
                            </Link>
                          ) : (
                            <Link key={l.label} to={l.to} className={inlineLink}>
                              {l.label}
                            </Link>
                          ),
                        )}
                      </div>
                    </div>
                  </ScrollCard>
                </li>
              ))}
            </ul>
            <h3 className="ps-head mt-10 text-xl font-extrabold">
              Services you can book
            </h3>
            <div className="mt-4 flex justify-between gap-4 text-sm font-semibold text-[#5b7089]">
              <span>Service</span>
              <span>Common jobs</span>
            </div>
            <ul className="mt-2 divide-y divide-[#d5dee8] border-y border-[#d5dee8]">
              {services.map((sv, index) => (
                <li key={sv.title} className="py-4">
                  <ScrollCard
                    variant="lift"
                    delay={(index % 4) * 0.06}
                    className="flex justify-between gap-4"
                  >
                    <span className="ps-head font-extrabold">{sv.title}</span>
                    <span className="max-w-[55%] text-right leading-relaxed text-[#3d5168]">
                      {sv.jobs}
                    </span>
                  </ScrollCard>
                </li>
              ))}
            </ul>
          </section>

          {/* How it works (a real sequence) */}
          <section
            data-panel="2"
            id="how-it-works"
            className="scroll-mt-4 border-t border-[#d5dee8] py-16 lg:py-28"
          >
            <img
              src={IMG.howItWorks}
              alt="How we check every professional before they reach your door"
              className="mb-8 h-72 w-full rounded-2xl bg-white object-contain p-3 ring-1 ring-[#d5dee8]/80 lg:hidden"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <SplitTextHeading
              as="h2"
              text="How we check every professional before they reach your door"
              highlightWords={["check", "professional"]}
              className="ps-head text-3xl font-extrabold md:text-4xl"
            />
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#3d5168]">
              Anyone who wants to take bookings on OdyNow goes through our
              checks first. Fill in the steps you actually follow, and remove
              any you don't:
            </p>
            <ol className="mt-10 space-y-0 overflow-x-clip">
              {steps.map((s, i) => (
                <StepReveal
                  key={s.title}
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
                  <div>
                    <h3 className="ps-head text-lg font-extrabold">
                      {s.title}
                    </h3>
                    <p className="mt-1 max-w-md leading-relaxed text-[#3d5168]">
                      {s.body}
                    </p>
                  </div>
                </StepReveal>
              ))}
            </ol>
            <p className="mt-10 max-w-xl text-[#3d5168]">
              Once a professional is on the platform, every job they do is
              logged against their name. Customer ratings after each visit tell
              us who is doing good work and who needs another look.
            </p>
          </section>

          {/* Switching */}
          <section
            data-panel="3"
            id="switching"
            className="border-t border-[#d5dee8] py-16 lg:py-28"
          >
            <div className="mb-8 h-64 overflow-hidden rounded-2xl bg-white ring-1 ring-[#d5dee8]/80 lg:hidden">
              <img
                src={IMG.switching}
                alt="What you can expect when you book with OdyNow"
                className="h-full w-full scale-[1.22] object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <SplitTextHeading
              as="h2"
              text="What you can expect when you book with OdyNow"
              highlightWords={["OdyNow"]}
              className="ps-head text-3xl font-extrabold md:text-4xl"
            />
            <ul className="mt-6 max-w-xl space-y-5">
              {expectations.map((e, i) => (
                <li key={e.title}>
                  <ScrollCard
                    variant="pop"
                    delay={(i % 4) * 0.08}
                    className="flex items-start gap-2"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#137a3a]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="ps-head text-lg font-extrabold">
                        {e.title}
                      </h3>
                      <p className="mt-1 leading-relaxed text-[#3d5168]">
                        {e.body}
                      </p>
                    </div>
                  </ScrollCard>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-lg">
              Ready to try it?{" "}
              <Link to="/" hash="our-services" className={inlineLink}>
                See prices and book a service →
              </Link>
            </p>
          </section>
        </div>
      </div>

      {/* ---------------------------------------------------------- */}
      {/* FAQ (AEO)                                                   */}
      {/* ---------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-[#f6f8ff] py-20 sm:py-24 lg:py-28">
        {/* Background decoration */}
        <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-blue-200/30 blur-[100px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-amber-100/50 blur-[110px]" />

        <div className="relative mx-auto max-w-375 px-4 sm:px-6 lg:px-8">
          {/* Section heading */}
          <FadeIn className="mb-8 max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-bold text-[#1E37D4] shadow-sm">
              <HelpCircle size={16} />
              Got questions?
            </div>

            <SplitTextHeading
              as="h2"
              text="Questions people ask about OdyNow"
              highlightWords={["about", "OdyNow"]}
              className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
            />
          </FadeIn>

          {/* FAQ accordion */}
          <FaqRevealList className="mx-auto max-w-375 space-y-4">
            {aboutFaqs.map((faq, index) => {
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
