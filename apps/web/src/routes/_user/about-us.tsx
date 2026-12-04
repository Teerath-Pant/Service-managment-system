import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  FileText,
  Receipt,
  Route as RouteIcon,
  Smartphone,
} from "lucide-react";

export const Route = createFileRoute("/_user/about-us")({
  head: () => ({
    meta: [
      {
        title:
          "About PremiumServe | Field Service Management Software for Service Businesses",
      },
      {
        name: "description",
        content:
          "PremiumServe is field service management software for HVAC, plumbing, electrical and cleaning teams. Scheduling, dispatching, quoting, invoicing and payments in one place.",
      },
    ],
  }),
  component: AboutUsPage,
});

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */
const IMG = {
  hero: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80",
  story:
    "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1200&q=80",
  team: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1200&q=80",
};

// The sticky panel follows one work order through four stages as you scroll.
const panels = [
  { id: "story", img: IMG.story, alt: "Service crew planning a job on site", status: "Requested" },
  { id: "features", img: IMG.hero, alt: "Technician checking equipment on site", status: "Scheduled" },
  { id: "how-it-works", img: IMG.team, alt: "Technician preparing tools for a service call", status: "On site" },
  { id: "switching", img: IMG.story, alt: "Crew finishing a job and signing off", status: "Paid" },
];

const aboutFaqs = [
  {
    question: "What is field service management software?",
    answer:
      "Field service management software helps companies that send technicians to customer sites operate their daily activities. It does job scheduling and dispatching, quotes, invoices, payments and customer records all in one system. So office staff and field crews are working off the same current information.",
  },
  {
    question: "What does PremiumServe do?",
    answer:
      "PremiumServe is field service management software designed for HVAC, plumbing, electrical, cleaning and other on-site service businesses. It helps you schedule jobs, assign technicians, track field operations, create estimates, manage payment and monitor business performance via a central dashboard and mobile app.",
  },
  {
    question: "Who is PremiumServe built for?",
    answer:"PremiumServe is designed for independent professionals, small businesses and growing service companies managing approximately 1 to 100 technicians. It supports HVAC, plumbing, electrical, appliance repair, pest control, landscaping and cleaning businesses looking to replace spreadsheets, paperwork and scattered communication with a more organised system.",
  },
  {
    question: "How is PremiumServe different from ServiceTitan, Jobber or Housecall Pro?",
    answer:
      "PremiumServe is dedicated to making field service management simple, effective and accessible. It’s easy to onboard and transparent pricing with a user-friendly dispatch board allows businesses to run their day-to-day operations without cumbersome workflows. Book a demo to experience its features and compare the options available.",
  },
  {
    question: "Can I move from another field service app without losing data?",
    answer:
      "Yeah PremiumServe can import data from existing systems such as customer information, job history, price lists and recurring service agreements by CSV exports. We can help you organize your information and move it to a new platform with minimal disruption.",
  },
  {
    question: "Does PremiumServe integrate with QuickBooks?",
    answer:
      "PremiumServe is designed to make financial management easy, keeping customer records, invoices and payment information organized. Accounting integrations and supported payment methods can reduce manual data entry and make financial tracking easier.",
  },
  {
    question: "Do my technicians require a different app?",
    answer:
      "Using the PremiumServe mobile app on Android and iOS devices, technicians can access their assigned jobs, view customer information, manage their schedules and upload job photos, add notes, prepare estimates and collect customer signatures and payments. Mobile access lets technicians stay connected to the office while at the customer site.",
  },
  {
    question: "What is the PremiumServe cost?",
    answer:
      "PremiumServe pricing is determined by your business requirements and team size. Price: It is determined by the plan and the number of users. Get in touch with our team for a personalized quote and more information on the features included in each plan.",
  },
];

const features = [
  {
    icon: CalendarCheck,
    title: "Scheduling and dispatching",
    body: "Drag a job onto a technician's day, see who's free, and send it. Recurring jobs and service agreements fill in on their own.",
  },
  {
    icon: RouteIcon,
    title: "GPS tracking and route optimization",
    body: "See where every van is. Route suggestions cut drive time, and customers get an arrival window instead of a vague 'sometime today'.",
  },
  {
    icon: Smartphone,
    title: "Mobile app for technicians",
    body: "Job details, customer history, photos, checklists and signatures in the technician's pocket. No more calling the office for an address.",
  },
  {
    icon: FileText,
    title: "Estimates and work orders",
    body: "Build good-better-best quotes on site from your price book. When the customer says yes, the quote turns into a work order.",
  },
  {
    icon: Receipt,
    title: "Invoicing and payments",
    body: "Invoice from the driveway and take a card or UPI payment before the van leaves. Late payments get reminders without anyone chasing.",
  },
  {
    icon: BarChart3,
    title: "Reporting",
    body: "Revenue per technician, first-time fix rate, job costing and repeat customers. The numbers you'd otherwise dig out of five spreadsheets.",
  },
];

const steps = [
  {
    title: "A customer calls or books online",
    body: "The request lands in one inbox with the customer's history already attached.",
  },
  {
    title: "You assign the best technician",
    body: "Skills, location and availability are on screen. One drag, and the job is on their phone.",
  },
  {
    title: "They do the work and quote on site",
    body: "Photos, notes, parts used and the customer's signature get saved to the job.",
  },
  {
    title: "Invoice goes out, payment comes in",
    body: "The invoice is sent before the van pulls away, and the books stay in sync.",
  },
];

const industries =
  "HVAC, plumbing, electrical, appliance repair, cleaning, pest control, landscaping, solar installation, pool service and garage doors";

// Replace with real figures before publishing.
const numbers = [
  { k: "10,000+", v: "jobs completed every month" },
  { k: "500+", v: "verified technicians" },
  { k: "4.8 / 5", v: "average customer rating" },
  { k: "50+", v: "service types supported" },
];

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */
const inlineLink =
  "font-semibold text-[#b85f00] underline decoration-2 underline-offset-4 hover:text-[#8f4800] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8c00]";

const primaryBtn =
  "inline-flex items-center gap-2 rounded-lg bg-[#ff8c00] px-6 py-3.5 font-bold text-[#0e2238] shadow-[0_3px_0_#b85f00] transition active:translate-y-[2px] active:shadow-[0_1px_0_#b85f00] hover:bg-[#ff9d26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e2238]";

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
            <h1 className="ps-head text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-[3.75rem]">
              Field service management software that keeps the office and the van on the same page
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#3d5168]">
              PremiumServe gives HVAC, plumbing, electrical and cleaning teams one place to schedule jobs,
              dispatch technicians, send quotes and get paid. No whiteboards, no sticky notes, no 9 p.m. texts
              asking who's going where.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link to="/" className={primaryBtn}>
                Book a free demo
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#how-it-works" className={inlineLink}>
                See how one job flows
              </a>
            </div>
            <p className="mt-5 text-sm text-[#5b7089]">
              No setup fee. No long contract. Most teams are booking jobs within a day.
            </p>
          </div>

          {/* Job ticket with a stamp that lands once */}
          <div className="relative mx-auto w-full max-w-full">
            <img src="/about_us.png" alt="Technician checking equipment on site" className="rounded-2xl " />
          </div>
        </div>

        <dl className="mx-auto grid max-w-7xl grid-cols-2 border-t border-[#d5dee8] px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          {numbers.map((n, i) => (
            <div key={n.v} className={`py-6 ${i > 0 ? "md:border-l md:pl-8" : ""} border-[#d5dee8]`}>
              <dt className="ps-head text-3xl font-extrabold">{n.k}</dt>
              <dd className="mt-1 text-sm text-[#5b7089]">{n.v}</dd>
            </div>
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
                  <span className="ps-head font-extrabold">Work order #1042</span>
                  <span className="rounded-full bg-[#0e2238] px-3 py-1 text-xs font-bold text-white" aria-live="polite">
                    {panels[active].status}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden="true">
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

        {/* Scrolling content */}
        <div>
          {/* Story */}
          <section data-panel="0" id="story" className="py-16 lg:py-28">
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
              We started because the office and the field never agreed
            </h2>
            <div className="mt-6 max-w-xl space-y-5 text-lg leading-relaxed text-[#3d5168]">
              <p>
                Service businesses lose hours every week to the same small problems. The address was wrong. The
                technician didn't know about the gate code. The quote was on a notepad and the invoice went out
                nine days later. None of it is hard to fix, but it's hard to fix with five different tools.
              </p>
              <p>
                PremiumServe is a single <strong className="text-[#0e2238]">field service management platform</strong>{" "}
                that handles <strong className="text-[#0e2238]">job scheduling and dispatching</strong>,{" "}
                <strong className="text-[#0e2238]">work order management</strong>,{" "}
                <strong className="text-[#0e2238]">estimates and invoicing</strong> and{" "}
                <strong className="text-[#0e2238]">online payments</strong>. Your dispatcher, your technicians and
                your customers all see the same thing, at the same time.
              </p>
              <p>
                Run a small crew and want to see it with your own jobs?{" "}
                <Link to="/" className={inlineLink}>
                  Book a 20-minute demo
                </Link>{" "}
                and we'll set up a sample day using your services and prices.
              </p>
            </div>
          </section>

          {/* Features */}
          <section data-panel="1" id="features" className="border-t border-[#d5dee8] py-16 lg:py-28">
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
              Everything a service business runs on, in one app
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#3d5168]">
              If you've looked at ServiceTitan, Jobber, Housecall Pro, Workiz or FieldPulse, this list will look
              familiar. The difference is in how little effort it takes to use.
            </p>
            <ul className="mt-10 divide-y divide-[#d5dee8] border-y border-[#d5dee8]">
              {features.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-4 py-5">
                  <Icon className="mt-1 h-6 w-6 shrink-0 text-[#b85f00]" aria-hidden="true" />
                  <div>
                    <h3 className="ps-head text-lg font-extrabold">{title}</h3>
                    <p className="mt-1 max-w-lg leading-relaxed text-[#3d5168]">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-lg">
              Want to see the dispatch board and mobile app working together?{" "}
              <Link to="/" className={inlineLink}>
                Start your free trial
              </Link>
              .
            </p>
          </section>

          {/* How it works (a real sequence) */}
          <section data-panel="2" id="how-it-works" className="scroll-mt-4 border-t border-[#d5dee8] py-16 lg:py-28">
            <img
              src={IMG.team}
              alt="Technician preparing tools for a service call"
              className="mb-8 h-64 w-full rounded-2xl object-cover lg:hidden"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <h2 className="ps-head text-3xl font-extrabold md:text-4xl">One job, from first call to final payment</h2>
            <ol className="mt-10 space-y-0">
              {steps.map((s, i) => (
                <li key={s.title} className="relative flex gap-5 pb-9 last:pb-0">
                  {i < steps.length - 1 && (
                    <span className="absolute left-4.25 top-10 h-[calc(100%-2.5rem)] w-px bg-[#c5d2e0]" aria-hidden="true" />
                  )}
                  <span className="ps-head z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0e2238] font-extrabold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="ps-head text-lg font-extrabold">{s.title}</h3>
                    <p className="mt-1 max-w-md leading-relaxed text-[#3d5168]">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-10 max-w-xl text-[#3d5168]">
              Built for {industries}. Not on the list? <Link to="/" className={inlineLink}>Tell us your trade</Link> and
              we'll show you how a job looks in your world.
            </p>
          </section>

          {/* Switching */}
          <section data-panel="3" id="switching" className="border-t border-[#d5dee8] py-16 lg:py-28">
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
              Looking for a ServiceTitan, Jobber or Housecall Pro alternative?
            </h2>
            <div className="mt-6 max-w-xl space-y-5 text-lg leading-relaxed text-[#3d5168]">
              <p>
                Plenty of our customers came to us after trying one of the big names. The usual reasons are the
                same: it was more software than they needed, pricing crept up, or the crew never really used the
                mobile app.
              </p>
              <p>
                We'd rather you pick the right tool than ours, so here's what we'll do. Tell us what you use today.
                We'll import your customers, price book and job history, and show you your own work running in
                PremiumServe before you pay anything.
              </p>
            </div>
            <ul className="mt-6 space-y-2">
              {[
                "Customer, job and price book import from CSV",
                "Run both systems side by side while you switch",
                "Onboarding by a person, not a help article",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#137a3a]" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-8">
              <Link to="/" className={primaryBtn}>
                Talk to us about switching
                <ArrowRight className="h-4 w-4" />
              </Link>
            </p>
          </section>
        </div>
      </div>

      {/* ---------------------------------------------------------- */}
      {/* FAQ (AEO)                                                   */}
      {/* ---------------------------------------------------------- */}
      <section id="faq" className="border-y border-[#d5dee8] bg-white py-16 lg:py-24">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: aboutFaqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            }),
          }}
        />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[5fr_7fr] lg:px-8">
          <div>
            <h2 className="ps-head text-3xl font-extrabold md:text-4xl">
              Field service management questions, answered
            </h2>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-[#3d5168]">
              Short answers first. If you want to see any of it live, we're one{" "}
              <Link to="/" className={inlineLink}>
                demo booking
              </Link>{" "}
              away.
            </p>
          </div>

          <div className="divide-y divide-[#d5dee8] border-y border-[#d5dee8]">
            {aboutFaqs.map((faq) => (
              <details key={faq.question} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff8c00]">
                  <h3 className="ps-head text-lg font-extrabold">{faq.question}</h3>
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eef2f6] text-xl leading-none text-[#b85f00] transition-transform duration-300 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-[#3d5168]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* CLOSING CTA                                                 */}
      {/* ---------------------------------------------------------- */}
      <section className="bg-[#0e2238] px-4 py-20 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="ps-head max-w-xl text-3xl font-extrabold md:text-4xl">
              Give your dispatcher their evenings back
            </h2>
            <p className="mt-3 max-w-lg text-lg text-[#b9c8d8]">
              Setup takes about a day. If it isn't a better way to run your jobs, you've lost nothing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link to="/" className={primaryBtn}>
              Book a free demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#faq"
              className="font-semibold text-white underline decoration-2 underline-offset-4 hover:text-[#ffb455] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Read the FAQ
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}