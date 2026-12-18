import { createFileRoute, Link } from "@tanstack/react-router";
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
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { SERVICE_AREA } from "@repo/shared/service-area";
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
  "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#ff8c00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/20 transition";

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
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#ff8c00]/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 -bottom-24 h-56 w-56 rounded-full bg-orange-400/10 blur-3xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-300 ring-1 ring-white/10">
                <LifeBuoy size={12} className="text-[#ff8c00]" />
                Customer Care &amp; Support
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Contact Us
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Have questions or need help? Please fill out the form below and
                we&apos;ll get back to you as soon as possible.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Hours
                </p>
                <p className="mt-1 text-xs sm:text-sm font-bold text-white">
                  9 AM – 7 PM
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Availability
                </p>
                <p className="mt-1 text-xs sm:text-sm font-bold text-white">
                  7 Days / Week
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-2xl border border-orange-400/25 bg-[#ff8c00]/15 px-4 py-3 backdrop-blur-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-orange-200">
                  Service Area
                </p>
                <p className="mt-1 text-xs sm:text-sm font-bold text-white">
                  {SERVICE_AREA.city}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Grid: Form Left + Contact Stack Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left: Enquiry Form */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-6">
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
                    Full Name <span className="text-[#ff8c00]">*</span>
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
                    Phone Number <span className="text-[#ff8c00]">*</span>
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
                    City <span className="text-[#ff8c00]">*</span>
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
                  Service / Topic <span className="text-[#ff8c00]">*</span>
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
                  Message <span className="text-[#ff8c00]">*</span>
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#ff8c00] to-[#e67300] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition hover:brightness-105 active:scale-[0.99]"
              >
                <Send size={15} />
                <span>Send Message</span>
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Lock size={12} className="text-[#ff8c00]" />
                We respect your privacy and never share your contact details.
              </p>
            </form>
          </div>

          {/* Right: Unified Contact Card + Booking Ticket CTA */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs divide-y divide-slate-100">
              <div className="flex items-start gap-3.5 pb-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
                  <Phone size={18} />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Helpline
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                    +91 XXXXX XXXXX
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Booking &amp; schedule assistance
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
                  <Mail size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Email Support
                  </p>
                  <a
                    href="mailto:support@hovisu.com"
                    className="mt-0.5 block truncate text-sm font-extrabold text-slate-900 transition hover:text-[#ff8c00]"
                  >
                    support@hovisu.com
                  </a>
                  <p className="mt-0.5 text-xs text-slate-500">
                    General &amp; partner enquiries
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
                  <Clock size={18} />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Working Hours
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">
                    Monday – Sunday · 9:00 AM – 7:00 PM
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Same-day technician visits available
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
                  <MapPin size={18} />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Operations Office
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">
                    OdyNow Home Services
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    [Registered office address] · {SERVICE_AREA.city}
                  </p>
                </div>
              </div>
            </div>

            {/* Existing Booking Support CTA + Trust */}
            <div className="rounded-3xl bg-[#111820] p-6 text-white shadow-lg space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff8c00]/15 text-[#ff8c00] ring-1 ring-[#ff8c00]/30">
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white ring-1 ring-white/15 transition hover:bg-[#ff8c00] hover:ring-[#ff8c00]"
              >
                <span>Open Support Desk</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
