import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  CreditCard,
  Headset,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

export const Route = createFileRoute("/_user/cancellation-policy")({
  head: () => ({
    meta: [
      { title: "Cancellation & Refund Policy | OdyNow" },
      {
        name: "description",
        content:
          "Read OdyNow's cancellation, rescheduling and refund policy for home service bookings.",
      },
      {
        name: "keywords",
        content:
          "OdyNow cancellation policy, home service cancellation, booking reschedule, service refund policy",
      },
      { property: "og:title", content: "Cancellation & Refund Policy | OdyNow" },
      {
        property: "og:description",
        content:
          "Understand how to cancel or reschedule a OdyNow booking and how refund requests are handled.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://services.odynow.com/cancellation-policy" },
    ],
    links: [{ rel: "canonical", href: "https://services.odynow.com/cancellation-policy" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(jsonLd),
      },
    ],
  }),
  component: CancellationPolicyPage,
});

type PolicyBlock =
  | { type: "p"; text: string }
  | { type: "h4"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "list"; items: string[] }
  | { type: "cta"; lead?: string; label: string; href: string };

type PolicySection = {
  id: string;
  number: string;
  title: string;
  icon: typeof XCircle;
  blocks: PolicyBlock[];
};

const sections: PolicySection[] = [
  {
    id: "at-a-glance",
    number: "01",
    title: "The policy at a glance",
    icon: ShieldCheck,
    blocks: [
      { type: "table", headers: ["Situation", "What happens"], rows: [
        ["You cancel more than 24 hours before the slot", "Free cancellation. Full refund if you paid in advance."],
        ["You cancel within 24 hours of the slot", "The cancellation fee displayed before you confirm your booking applies."],
        ["You cancel after the professional has arrived, or you're not there", "The visit fee displayed in your booking applies."],
        ["You reschedule more than 24 hours before the slot", "Free, once per booking."],
        ["The professional or OdyNow cancels", "No cancellation charge. You can choose a rebooking or a full refund of any advance payment."],
        ["The professional is more than 30 minutes late", "You can request a free cancellation or ask us to arrange another time."],
        ["The work isn't right", "Report the issue within 48 hours for a review and, where appropriate, a free re-service or refund."],
      ] },
      { type: "p", text: "Approved refunds are generally processed within 5–7 business days, depending on your payment provider or bank." },
    ],
  },
  {
    id: "cancelling-rescheduling",
    number: "02",
    title: "Cancelling and rescheduling",
    icon: XCircle,
    blocks: [
      { type: "h4", text: "How to cancel or reschedule a booking" },
      { type: "p", text: "Open My Bookings in the OdyNow app or website, choose the booking and tap Cancel or Reschedule. You'll see any applicable fee before you confirm." },
      { type: "p", text: "If you can't manage the change in the app, contact us at odynow01@gmail.com and we'll help you." },
      { type: "h4", text: "Free cancellation and the cancellation fee" },
      { type: "p", text: "You can cancel for free up to 24 hours before your booked slot." },
      { type: "p", text: "If you cancel within 24 hours, the cancellation fee displayed during booking confirmation applies. This helps cover the professional's time and travel arrangements after they have planned their schedule around your job." },
      { type: "p", text: "If you aren't home when the professional arrives, or you can't be reached within 15 minutes of their arrival, we may treat the booking as a no-show. In that case, the visit fee displayed in your booking applies." },
      { type: "p", text: "We won't charge a fee that wasn't disclosed to you before you confirmed the booking." },
      { type: "h4", text: "Rescheduling a booking" },
      { type: "p", text: "You can move a booking to another date or time for free up to 24 hours before the original slot, once per booking." },
      { type: "p", text: "Rescheduling within 24 hours of the slot may be treated as a late cancellation. Any applicable fee will be shown before you confirm the change." },
      { type: "h4", text: "Rules for longer and larger jobs" },
      { type: "p", text: "Some services require additional preparation. The following cancellation cut-offs are suggested for these services:" },
      { type: "table", headers: ["Service", "Free cancellation until", "After that"], rows: [
        ["AC repair, plumbing and electrical", "24 hours before the slot", "The disclosed cancellation fee may apply."],
        ["Home deep cleaning", "24 hours before the slot", "The disclosed cancellation fee may apply."],
        ["Pest control", "24 hours before the slot", "The disclosed cancellation fee may apply."],
        ["House painting", "48 hours before work starts", "Approved material costs already incurred, or the disclosed cancellation fee, may apply."],
      ] },
      { type: "p", text: "For painting and other jobs requiring materials, we will only charge for materials purchased specifically for your job if the costs were communicated to you and approved in advance." },
      { type: "h4", text: "Same-day and urgent bookings" },
      { type: "p", text: "Same-day and urgent bookings can be cancelled for free until a professional has been assigned." },
      { type: "p", text: "Once a professional has been assigned, the cancellation fee displayed in your booking may apply. If the professional has already arrived, the displayed visit fee may apply." },
      
    ],
  },
  {
    id: "refunds",
    number: "03",
    title: "Cancellations by OdyNow or the professional, refunds and re-service",
    icon: CreditCard,
    blocks: [
      { type: "h4", text: "When OdyNow or the professional cancels" },
      { type: "p", text: "Sometimes we have to cancel a booking because the assigned professional is unavailable, no suitable professional is available in your area, or an unexpected issue prevents the service from going ahead." },
      { type: "p", text: "When OdyNow or the professional cancels, you won't be charged a cancellation fee. If you've paid in advance, you can choose between the next available appointment or a full refund." },
      { type: "p", text: "If the address is incorrect, if the location is not safe to access or if the work requested is substantially different from the service originally booked we reserve the right to cancel a booking. If we do this we will explain why and any charges before carrying out the work. No undisclosed fee will be applied." },
      { type: "h4", text: "If your professional is late or doesn't arrive" },
      { type: "p", text: "If your professional is more than 30 minutes late without a reasonable update, contact OdyNow support through your booking." },
      { type: "p", text: "You can request a free cancellation or ask us to arrange another available time. If the professional doesn't arrive and the service cannot be completed, you'll receive a full refund of any amount paid for that booking." },
      { type: "h4", text: "If the work isn't right" },
      { type: "p", text: "Tell us within 48 hours of the service if the work wasn't completed properly or the same problem returns." },
      { type: "p", text: "You can also raise this through My Bookings or email us at odynow01@gmail.com. Please send us your booking details and a description of the problem. It’s helpful to review the problem with photos or videos." },
      { type: "p", text: "After reviewing your complaint, we may arrange for a professional to return and correct the issue at no additional labour charge, or provide a partial or full refund where appropriate." },
      { type: "p", text: "This does not automatically cover new problems, damage occurring after the service, or parts and materials supplied by the customer that are defective or unsuitable." },
      { type: "cta", label: "Report a problem with a booking →", href: "/contact-us" },
      { type: "h4", text: "How refunds work" },
      { type: "list", items: [
        "Approved refunds are sent to the original payment method wherever possible.",
        "Refunds are generally processed within 5–7 business days after approval. Your bank or payment provider may take additional time to show the amount.",
        "For bookings paid in cash, approved refunds are made through UPI or bank transfer. You'll need to provide the necessary payment details to our support team.",
        "Promotional discounts and coupons are not refundable as cash. Where a booking is cancelled by OdyNow or the professional, we may reissue an eligible coupon or promotional credit.",
      ] },
      { type: "h4", text: "What isn't covered" },
      { type: "p", text: "The following costs may not be refundable:" },
      { type: "list", items: [
        "Materials or products purchased specifically for your job, where you approved the purchase before it was made.",
        "Work already completed and accepted by you.",
        "Charges for a visit or service that could not be completed because you were unavailable or did not provide access to the property, where the applicable fee was disclosed in advance.",
        "Promotional discounts or coupons, which cannot be exchanged for cash.",
      ] },
      { type: "p", text: "We may review repeated cancellations, no-shows or other misuse of this policy. OdyNow may update this policy from time to time and will update the date at the top of this page when changes are made." },
    ],
  },
  {
    id: "partners",
    number: "04",
    title: "For OdyNow partners",
    icon: Clock3,
    blocks: [
      { type: "p", text: "If you're a OdyNow service partner and need to cancel a job, please cancel it through the partner app at least 12 hours before the scheduled slot wherever possible. This gives us time to notify the customer and arrange another professional." },
      { type: "p", text: "Late cancellations and no-shows may affect your partner performance record and future job allocation. Repeated cancellations without a valid reason may lead to further review of your account." },
      { type: "p", text: "If an emergency prevents you from attending a job, notify OdyNow support as soon as possible." },
    ],
  },
];

const faqs = [
  { question: "Can I cancel a OdyNow booking?", answer: "Yes. You can cancel any booking from My Bookings in the OdyNow app or website. Cancellation is free up to 24 hours before your slot. After that, the cancellation fee displayed during booking confirmation may apply." },
  { question: "OdyNow does not have cancelation fees.", answer: "You may be charged a cancelation fee if you cancel your slot within 24 hours or are not available when the professional arrives. Cancelations made more than 24 hours before the booking are free." },
  { question: "Can I change my booking instead of canceling?", answer: "\"Yes. You can change the date or time of your booking up to 24 hours before the slot, free of charge, once per booking. Changes made after this may be considered a late cancelation." },
  { question: "Once the professional is on site can I cancel?", answer: "Yes, but the visit fee shown in your booking may apply because the professional has already traveled to your home." },
  { question: "What if the professional cancels my booking?", answer: "You won't have to pay a cancelation fee. You may select another available appointment or request a full refund of any advance payment." },
  { question: "What if the professional is late?", answer: "If your professional is over 30 minutes late without a reasonable update, please contact OdyNow support. You can ask for a free cancelation, or ask us to reschedule." },
  { question: "How much time does a refund take on OdyNow?", answer: "Refunds are processed within 5-7 business days after approval. How long it takes to appear in your account will depend on your bank or payment provider." },
  { question: "How do I request a refund?", answer: "Open the booking in My Bookings and report the problem, or contact odynow01@gmail.com. For issues with completed work, report the problem within 48 hours of the service." },
  { question: "What if I'm not happy with the work?", answer: "Please report the issue within 48 hours. OdyNow will investigate your complaint and may arrange for free re-service and/or a partial or full refund, depending on the problem." },
  { question: "Can I get cash booking refund?", answer: "Yes. For cash bookings which are approved for refund, the refund will be through UPI/bank transfer. 5-7 business days processing time after approval" },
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
        "OdyNow connects customers with home service professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control. It also helps service businesses manage bookings, technicians and payments.",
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
      publisher: {
        "@id": "https://services.odynow.com/#organization",
      },
      inLanguage: "en-IN",
    },
    {
      "@type": "WebPage",
      "@id": "https://services.odynow.com/cancellation-policy#webpage",
      url: "https://services.odynow.com/cancellation-policy",
      name: "Cancellation and Refund Policy | OdyNow",
      description:
        "Learn about OdyNow's cancellation, rescheduling and refund policy. Find out about cancellation windows, late arrivals, refunds, re-service and how to report a booking problem.",
      isPartOf: {
        "@id": "https://services.odynow.com/#website",
      },
      about: {
        "@id": "https://services.odynow.com/#organization",
      },
      mainEntity: {
        "@id": "https://services.odynow.com/cancellation-policy#faq",
      },
      breadcrumb: {
        "@id": "https://services.odynow.com/cancellation-policy#breadcrumb",
      },
      dateModified: "2026-12-12",
      inLanguage: "en-IN",
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://services.odynow.com/cancellation-policy#breadcrumb",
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
          name: "Cancellation and Refund Policy",
          item: "https://services.odynow.com/cancellation-policy",
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://services.odynow.com/cancellation-policy#faq",
      isPartOf: {
        "@id": "https://services.odynow.com/cancellation-policy#webpage",
      },
      mainEntity: [
        {
          "@type": "Question",
          name: "Can I cancel a OdyNow booking?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. You can cancel any booking from My Bookings in the OdyNow app or website. Cancellation is free up to 24 hours before your slot. After that, the cancellation fee displayed during booking confirmation may apply.",
          },
        },
        {
          "@type": "Question",
          name: "Is there a cancellation fee on OdyNow?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "A cancellation fee may apply if you cancel your slot within 24 hours or are not available when the professional arrives. Cancellations made more than 24 hours before the booking are free.",
          },
        },
        {
          "@type": "Question",
          name: "Can I change my booking instead of cancelling?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. You can change the date or time of your booking up to 24 hours before the slot, free of charge, once per booking. Changes made after this may be considered a late cancellation.",
          },
        },
        {
          "@type": "Question",
          name: "Can I cancel once the professional is on site?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, but the visit fee shown in your booking may apply because the professional has already travelled to your home.",
          },
        },
        {
          "@type": "Question",
          name: "What if the professional cancels my booking?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You won't have to pay a cancellation fee. You may select another available appointment or request a full refund of any advance payment.",
          },
        },
        {
          "@type": "Question",
          name: "What if the professional is late?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "If your professional is more than 30 minutes late without a reasonable update, please contact OdyNow support. You can ask for a free cancellation or request to reschedule.",
          },
        },
        {
          "@type": "Question",
          name: "How long does a OdyNow refund take?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Refunds are processed within 5–7 business days after approval. How long it takes to appear in your account depends on your bank or payment provider.",
          },
        },
        {
          "@type": "Question",
          name: "How do I request a refund?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Open the booking in My Bookings and report the problem, or contact odynow01@gmail.com. For issues with completed work, report the problem within 48 hours of the service.",
          },
        },
        {
          "@type": "Question",
          name: "What if I'm not happy with the work?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Please report the issue within 48 hours. OdyNow will investigate your complaint and may arrange free re-service and/or a partial or full refund, depending on the problem.",
          },
        },
        {
          "@type": "Question",
          name: "Can I get a refund for a cash booking?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Approved refunds for cash bookings are made through UPI or bank transfer. Processing generally takes 5–7 business days after approval.",
          },
        },
      ],
    },
  ],
};

function PolicyBlockView({ block }: { block: PolicyBlock }) {
  switch (block.type) {
    case "h4":
      return (
        <h4 className="pt-3 text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">
          {block.text}
        </h4>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-2xl border border-orange-100">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#fff7ed] text-slate-950">
              <tr>
                {block.headers.map((h) => (
                  <th key={h} className="px-4 py-3 font-extrabold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {block.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) => (
                    <td
                      key={i}
                      className={`px-4 py-3 align-top leading-7 ${i === 0 ? "font-semibold text-slate-900" : "text-slate-600"}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "list":
      return (
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm leading-7 text-slate-600">
              <CheckCircle2 className="mt-1.5 h-4 w-4 shrink-0 text-emerald-600" />
              {item}
            </li>
          ))}
        </ul>
      );
    case "cta":
      return (
        <p className="text-sm leading-7 text-slate-600">
          {block.lead && <>{block.lead} </>}
          <a href={block.href} className="font-extrabold text-orange-700 hover:text-orange-900">
            {block.label}
          </a>
        </p>
      );
    default:
      return <p className="text-sm leading-7 text-slate-600">{block.text}</p>;
  }
}

function CancellationPolicyPage() {
  return (
    <main className="overflow-hidden text-slate-800">
      {/* Hero */}
      <section className="relative isolate border-b border-orange-100">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_12%,rgba(255,190,120,0.25),transparent_38%),linear-gradient(180deg,#fffaf4_0%,#fff7ed_100%)]" />
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <div className="mt-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[.14em] text-orange-700 shadow-sm">
              <ShieldCheck className="h-4 w-4" /> Booking information
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Cancellation and{" "}
              <span className="text-[#e87916]">refund policy</span>
            </h1>
            <p className="mt-6 text-base leading-8 text-slate-600 sm:text-lg">
              Plans change, and sometimes a job doesn't go the way it should. This page explains when you can cancel or reschedule a OdyNow booking for free, when a cancellation fee applies, and how refunds work if a professional is late, doesn't turn up or the work isn't right. It applies to every service booked through OdyNow, including AC repair, plumbing, electrical work, cleaning, painting and pest control.
            </p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[.12em] text-slate-400">
              Last updated: 12 December 2026
            </p>
          </div>
        </div>
      </section>

      {/* Policy content */}
      <section className="border-y border-orange-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">

          <div className="min-w-0 ">
            <div className="space-y-10">
              {sections.map(({ id, number, title, icon: Icon, blocks }) => (
                <article
                  key={id}
                  id={id}
                  className="scroll-mt-8 border-b border-slate-100 pb-10 last:border-0"
                >
                  <div className="flex items-start gap-4">
                    
                    <div className="min-w-0">
                      
                      <h3 className="mt-1 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                        {title}
                      </h3>
                      <div className="mt-4 space-y-4">
                        {blocks.map((block, i) => (
                          <PolicyBlockView key={i} block={block} />
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <article id="contact">
              
              <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
                Contact us
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Questions about a cancellation or refund? Email odynow01@gmail.com or visit our Contact Us page to reach the OdyNow support team.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/contact-us"
                  className="inline-flex min-h-12 items-center justify-center gap-2  text-sm font-bold transition "
                >
                  Visit contact page |
                </Link>
                <a
                  href="mailto:odynow01@gmail.com"
                  className="inline-flex min-h-12 items-center justify-center text-sm font-bold text-slate-700 transition hover:border-orange-300 hover:text-orange-700"
                >
                  odynow01@gmail.com
                </a>
              </div>
            </article>

            <article id="faq" className="scroll-mt-8 mt-10 border-t border-slate-100 pt-10">
              <div className="flex items-start gap-4">
                
                <div className="min-w-0">
                  <h3 className="mt-1 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                    Cancellation and refund questions
                  </h3>
                  <div className="mt-4 space-y-6">
                    {faqs.map((faq) => (
                      <div key={faq.question}>
                        <h4 className="text-base font-extrabold text-slate-950">{faq.question}</h4>
                        <p className="mt-2 text-sm leading-7 text-slate-600">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

    </main>
  );
}