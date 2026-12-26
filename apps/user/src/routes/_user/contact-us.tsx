import { createFileRoute, Link } from "@tanstack/react-router";
import {
  FadeIn,
  ScrollCard,
  SplitTextHeading,
} from "@/components/user/motion-primitives";
import { createPageSeoHead } from "@/lib/seo";
import { useState } from "react";
import type { ChangeEvent } from "react";
import {
  ArrowRight,
  Clock,
  LifeBuoy,
  Lock,
  Mail,
  MapPin,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { SERVICE_AREA, SUPPORT_HOURS } from "@repo/shared/service-area";
import { useActiveCategories } from "@/components/user/home-service-page";

const FALLBACK_SERVICES = [
  "AC Repair & Service",
  "Plumber",
  "Electrician",
  "Home Deep Cleaning",
  "House Painting",
  "Pest Control",
  "Other / General Enquiry",
];

export const Route = createFileRoute("/_user/contact-us")({
  head: ({ matches }) => ({
    ...createPageSeoHead(
      matches.at(-1)?.pathname ?? "/",
      "Contact OdyNow",
      "Contact the OdyNow team for help with home services, bookings, or your account.",
    ),
    meta: [
      { title: "Contact OdyNow" },
      {
        name: "description",
        content:
          "Contact the OdyNow team for help with home services, bookings, or your account.",
      },
      { property: "og:title", content: "Contact OdyNow" },
      {
        property: "og:description",
        content:
          "Contact the OdyNow team for help with home services, bookings, or your account.",
      },
      { name: "twitter:title", content: "Contact OdyNow" },
      {
        name: "twitter:description",
        content:
          "Contact the OdyNow team for help with home services, bookings, or your account.",
      },
    ],
  }),
  component: ContactUs,
});

const labelClass =
  "block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5";
const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2B49F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B49F8]/20 transition";

function ContactUs() {
  const { categories } = useActiveCategories();
  const serviceOptions =
    categories.length > 0
      ? [...categories.map((c) => c.name), "Other / General Enquiry"]
      : FALLBACK_SERVICES;

  const [formData, setFormData] = useState<{
    name: string;
    phone: string;
    email: string;
    service: string;
    city: string;
    message: string;
  }>({
    name: "",
    phone: "",
    email: "",
    service: serviceOptions[0] ?? "AC Repair & Service",
    city: SERVICE_AREA.city,
    message: "",
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      email: "",
      service: serviceOptions[0] ?? "AC Repair & Service",
      city: SERVICE_AREA.city,
      message: "",
    });
  };

  return (
    <div className="min-h-[85vh] bg-slate-50/70 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Top Dark Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-[#111820] p-6 sm:p-10 text-white shadow-xl">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#2B49F8]/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 -bottom-24 h-56 w-56 rounded-full bg-blue-400/10 blur-3xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <FadeIn>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-300 ring-1 ring-white/10">
                  <LifeBuoy size={12} className="text-[#2B49F8]" />
                  Customer Care &amp; Support
                </span>
              </FadeIn>
              <SplitTextHeading
                as="h1"
                text="Contact Us"
                className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white"
              />
              <FadeIn delay={0.18}>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Have questions or need help? Please fill out the form below and
                  we&apos;ll get back to you as soon as possible.
                </p>
              </FadeIn>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
              <ScrollCard
                variant="pop"
                delay={0.18}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Hours
                </p>
                <p className="mt-1 text-xs sm:text-sm font-bold text-white">
                  9 AM – 7 PM
                </p>
              </ScrollCard>
              <ScrollCard
                variant="pop"
                delay={0.26}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Availability
                </p>
                <p className="mt-1 text-xs sm:text-sm font-bold text-white">
                  7 Days / Week
                </p>
              </ScrollCard>
              <ScrollCard
                variant="pop"
                delay={0.34}
                className="col-span-2 sm:col-span-1 rounded-2xl border border-blue-400/25 bg-[#2B49F8]/15 px-4 py-3 backdrop-blur-xs"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                  Service Area
                </p>
                <p className="mt-1 text-xs sm:text-sm font-bold text-white">
                  {SERVICE_AREA.city}
                </p>
              </ScrollCard>
            </div>
          </div>
        </section>

        {/* Main Grid: Form Left + Contact Stack Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start overflow-x-clip">
          {/* Left: Enquiry Form */}
          <ScrollCard
            variant="slide-left"
            delay={0.08}
            className="lg:col-span-7 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-6"
          >
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Send Us a Message
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Share your requirement or question and our operations team will
                reach out.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.success(
                  "Message received! Our team will get back to you shortly.",
                );
                resetForm();
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Full Name <span className="text-[#2B49F8]">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone Number <span className="text-[#2B49F8]">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="city" className={labelClass}>
                    City <span className="text-[#2B49F8]">*</span>
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    placeholder={SERVICE_AREA.city}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="service" className={labelClass}>
                  Service / Topic <span className="text-[#2B49F8]">*</span>
                </label>
                <select
                  id="service"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {serviceOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="message" className={labelClass}>
                  Message <span className="text-[#2B49F8]">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder="Tell us what you need help with..."
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#2B49F8] to-[#1E37D4] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:brightness-105 active:scale-[0.99]"
              >
                <Send size={15} />
                <span>Send Message</span>
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Lock size={12} className="text-[#2B49F8]" />
                We respect your privacy and never share your contact details.
              </p>
            </form>
          </ScrollCard>

          {/* Right: Unified Contact Card + Booking Ticket CTA */}
          <div className="lg:col-span-5 space-y-5">
            <ScrollCard
              variant="slide-right"
              delay={0.14}
              className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs divide-y divide-slate-100"
            >
              <div className="flex items-start gap-3.5 pb-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2B49F8] ring-1 ring-blue-200/70">
                  <Mail size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Email Support
                  </p>
                  <a
                    href="mailto:odynow01@gmail.com"
                    className="mt-0.5 block truncate text-sm font-extrabold text-slate-900 transition hover:text-[#2B49F8]"
                  >
                    odynow01@gmail.com
                  </a>
                  <p className="mt-0.5 text-xs text-slate-500">
                    General &amp; partner enquiries
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2B49F8] ring-1 ring-blue-200/70">
                  <Clock size={18} />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Working Hours
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">
                    Monday – Sunday · {SUPPORT_HOURS}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Same-day technician visits available
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2B49F8] ring-1 ring-blue-200/70">
                  <MapPin size={18} />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Our Location
                  </p>
                  <address className="mt-0.5 text-sm font-bold not-italic leading-6 text-slate-900">
                    Building No. 28 &amp; 29,
                    <br />
                    In Front of Rudrapur City Railway Station,
                    <br />
                    Rudrapur, Udham Singh Nagar,
                    <br />
                    Uttarakhand, India–263153.
                  </address>
                </div>
              </div>
            </ScrollCard>

            {/* Existing Booking Support CTA + Trust */}
            <ScrollCard
              variant="slide-right"
              delay={0.24}
              className="rounded-3xl bg-[#111820] p-6 text-white shadow-lg space-y-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B49F8]/15 text-[#2B49F8] ring-1 ring-[#2B49F8]/30">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">
                    Already have a booking?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Open a support ticket directly from your dashboard to track
                    replies and resolution updates in real time.
                  </p>
                </div>
              </div>

              <Link
                to="/support"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white ring-1 ring-white/15 transition hover:bg-[#2B49F8] hover:ring-[#2B49F8]"
              >
                <span>Open Support Desk</span>
                <ArrowRight size={14} />
              </Link>
            </ScrollCard>
          </div>
        </div>
      </div>
    </div>
  );
}
