import { partnerUrl } from "@shared/lib/urls";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { FooterServices } from "@/components/user/footer-services";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinkClass =
    "text-sm leading-7 text-slate-400 transition-colors duration-200 hover:text-orange-400";

  const headingClass =
    "mb-5 text-sm font-extrabold uppercase tracking-wider text-white";

  const partnerLoginUrl = `${partnerUrl}/login`;

  return (
    <footer className="relative overflow-hidden bg-[#111820] text-white">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-orange-500/[0.06] blur-[100px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-orange-500/[0.04] blur-[100px]" />

      <div className="relative mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
        {/* Top brand and CTA area */}
        <div className="flex flex-col gap-8 border-b border-white/10 py-12 lg:flex-row lg:items-center lg:justify-between lg:py-14">
          <div className="max-w-xl">
            <Link
              to="/"
              className="inline-flex items-center text-3xl font-extrabold tracking-tight text-white"
            >
              Hov<span className="text-[#ff8c00]">isu</span>
              <span className="ml-2 mt-1 h-2 w-2 rounded-full bg-orange-500" />
            </Link>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-400 sm:text-base">
              Premium Serve helps you book verified professionals for AC repair,
              plumbing, electrical work, cleaning, painting and pest control in{" "}
              <span className="text-slate-200">Your City</span>. You see the
              price before you confirm.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/"
              hash="our-services"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff8c00] to-[#e67300] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-orange-500/25"
            >
              Book a Service
              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <Link
              to="/partner"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:border-orange-400/50 hover:bg-white/[0.08]"
            >
              Become a Partner
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        {/* Footer links */}

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-10 sm:grid-cols-3 sm:gap-x-10 lg:gap-x-16 lg:py-14">
          {/* Company */}
          <div>
            <h3 className={headingClass}>Company</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/about-us" className={footerLinkClass}>
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact-us" className={footerLinkClass}>
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/services-page" className={footerLinkClass}>
                  Services
                </Link>
              </li>
            </ul>
          </div>

          {/* For Professionals */}
          <div>
            <h3 className={headingClass}>For Professionals</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/partner" className={footerLinkClass}>
                  Become a Partner
                </Link>
              </li>
              {/* <li>
        <a href="/field-service-management" className={footerLinkClass}>
          Field Service Management Software
        </a>
      </li> */}
              <li>
                <a href={partnerLoginUrl} className={footerLinkClass}>
                  Partner Login
                </a>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div className="col-span-2 sm:col-span-1">
            <h3 className={headingClass}>Help</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/about-us" hash="faq" className={footerLinkClass}>
                  FAQs
                </Link>
              </li>
              <li>
                <a href="/cancellation-policy" className={footerLinkClass}>
                  Cancellation Policy
                </a>
              </li>
              <li>
                <a href="/terms-and-conditions" className={footerLinkClass}>
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="/privacy-policy" className={footerLinkClass}>
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Contact information */}
        <div className="grid gap-6 border-t border-white/10 py-9 sm:grid-cols-2 lg:grid-cols-3">
          <a
            href="mailto:support@Premium Serve.com"
            className="group flex items-center gap-3"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-400/15 bg-orange-500/10 text-orange-400 transition-colors group-hover:bg-orange-500/20">
              <Mail size={19} />
            </span>
            <span>
              <span className="block text-xs font-semibold text-slate-500">
                Email Us
              </span>
              <span className="mt-1 block text-sm font-semibold text-slate-200 transition-colors group-hover:text-orange-400">
                support@Premium Serve.com
              </span>
            </span>
          </a>

          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-400/15 bg-orange-500/10 text-orange-400">
              <Phone size={19} />
            </span>
            <span>
              <span className="block text-xs font-semibold text-slate-500">
                Call Us
              </span>
              <span className="mt-1 block text-sm font-semibold text-slate-200">
                +91 XXXXX XXXXX
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-1">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-400/15 bg-orange-500/10 text-orange-400">
              <MapPin size={19} />
            </span>
            <span>
              <span className="block text-xs font-semibold text-slate-500">
                Registered Office
              </span>
              <span className="mt-1 block text-sm font-semibold text-slate-200">
                [Registered office address]
              </span>
            </span>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs leading-6 text-slate-500 sm:text-sm">
            © {currentYear} Premium Serve. All rights reserved.
          </p>

          <p className="text-xs text-slate-500 sm:text-sm">
            Making home services easier, one booking at a time.
          </p>
        </div>
      </div>
    </footer>
  );
}
