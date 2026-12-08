import { useNavigate } from "@tanstack/react-router";
import { authClient } from "@shared/lib/auth-client";

/* ---------- Small icon helper (outline icons, 24x24) ---------- */
function Icon({ d, className = "w-6 h-6" }: { d: string; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

const ICONS = {
  tag: "M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3ZM6 6h.008v.008H6V6Z",
  shield:
    "M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z",
  clock: "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  check: "M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
};

const points = [
  {
    title: "Transparent pricing",
    text: "You see the price before you confirm. No hidden charges, no surprises at the door.",
    icon: ICONS.tag,
    tile: "bg-amber-50 text-amber-600 border-amber-100",
  },
  {
    title: "Verified professionals",
    text: "You know who is coming to your home, and we know who did the work.",
    icon: ICONS.shield,
    tile: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  {
    title: "On time, or told in time",
    text: "Same-day when it's urgent, scheduled when it isn't.",
    icon: ICONS.clock,
    tile: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    title: "Nothing gets lost",
    text: "Every booking stays visible from the first request to the last payment.",
    icon: ICONS.check,
    tile: "bg-purple-50 text-purple-600 border-purple-100",
  },
];

/* ---------- Hero illustration: a home with its AC unit ---------- */


/* ---------- Mini illustration: customer booking ---------- */
function BookingIllustration() {
  return (
    <img src="/customers.png" alt="Illustration of a customer booking a service" className="w-full h-full object-contain" />
  );
}

/* ---------- Mini illustration: job board for businesses ---------- */
function JobBoardIllustration() {
  
  return (
    <img src="/service.avif" alt="Illustration of a job board for service businesses" className="w-full h-full object-contain"/>
  );
}

export default function HomeAboutSection() {
  const navigate = useNavigate();

  const { data: session } = authClient.useSession();

  // Signed-out visitors go to customer registration; signed-in ones to services.
  const handleBookClick = () => {
    if (session === null) {
      void navigate({ to: "/signup" });
      return;
    }
    document.querySelector("#our-services")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleBecomePartnerClick = () => {
    void navigate({ to: "/become-partner" });
  };

  return (
    <section
      id="about"
      className="relative w-full overflow-hidden bg-slate-50 py-20"
    >
      {/* dot grid, same as the hero */}
      <div
        className="absolute inset-0 z-0 opacity-50 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ---- Intro: text + illustration ---- */}
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Home services that are simple to book and{" "}
              <span className="text-[#ff8c00]">easy to run</span>
            </h2>
            <p className="mt-5 text-base sm:text-lg text-slate-500 leading-relaxed">
              Getting a tap fixed or an AC serviced shouldn&apos;t take five
              phone calls and a leap of faith. And running a home service
              business shouldn&apos;t mean living inside a phone and a notebook.
            </p>
            <p className="mt-4 text-base sm:text-lg text-slate-500 leading-relaxed">
              We built our platform for both sides of the door. Customers book
              verified professionals near them and see the price first. Service
              businesses get field service management that keeps every booking,
              technician and job in one place.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleBookClick}
                className="w-full sm:w-auto bg-[#ff8c00] text-white font-semibold py-3.5 px-8 rounded-xl text-sm hover:bg-orange-600 transition-all duration-200 shadow-lg shadow-orange-500/20 active:scale-95"
              >
                Book a Service
              </button>
              <button
                onClick={handleBecomePartnerClick}
                className="w-full sm:w-auto bg-white border border-slate-200 text-slate-700 font-semibold py-3.5 px-8 rounded-xl text-sm hover:bg-slate-50 transition-all duration-200 active:scale-95"
              >
                Become a Partner
              </button>
            </div>
          </div>

          {/* Illustration with floating cards (same card style as the hero) */}
          <div className="relative mx-auto w-full max-w-4xl aspect-10/9">
           <img src="/about.png" alt="Illustration of a home with its AC unit" className="w-full h-full object-contain" />
          </div>
        </div>

        {/* ---- What we stand for ---- */}
        <div className="mt-24 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((point) => (
            <div
              key={point.title}
              className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-100 border border-slate-100"
            >
              <div
                className={`w-11 h-11 rounded-xl border flex items-center justify-center ${point.tile}`}
              >
                <Icon d={point.icon} />
              </div>
              <h3 className="mt-5 text-base font-bold text-slate-900">
                {point.title}
              </h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                {point.text}
              </p>
            </div>
          ))}
        </div>

        {/* ---- Two audiences ---- */}
        <div className="mt-24 grid gap-6 lg:grid-cols-2">
          {/* Customers */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl shadow-slate-100 flex flex-col">
            <div className="bg-orange-50 h-52 sm:h-60 px-6 pt-4">
              <BookingIllustration />
            </div>
            <div className="p-7 flex flex-col grow">
              <h3 className="text-xl font-bold text-slate-900">
                For customers
              </h3>
              <p className="mt-2 text-sm sm:text-base text-slate-500 leading-relaxed">
                Book verified professionals near you, see the price first and
                follow your job from request to completion. AC repair,
                plumbers, electricians, cleaning and more.
              </p>
              <button
                onClick={handleBookClick}
                className="mt-6 self-start bg-[#ff8c00] text-white font-semibold py-3.5 px-8 rounded-xl text-sm hover:bg-orange-600 transition-all duration-200 shadow-lg shadow-orange-500/20 active:scale-95"
              >
                Book a Service
              </button>
            </div>
          </div>

          {/* Service businesses */}
          <div className="bg-slate-900 rounded-3xl overflow-hidden shadow-xl shadow-slate-200 flex flex-col">
            <div className="bg-slate-800 h-52 sm:h-60 px-6 pt-4">
              <JobBoardIllustration />
            </div>
            <div className="p-7 flex flex-col grow">
              <h3 className="text-xl font-bold text-white">
                For service businesses
              </h3>
              <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                Take bookings, get assigned the right work and keep every job
                organised in one place, whether you manage a few professionals
                or a growing team.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleBecomePartnerClick}
                  className="bg-[#ff8c00] text-white font-semibold py-3.5 px-8 rounded-xl text-sm hover:bg-orange-600 transition-all duration-200 active:scale-95"
                >
                  Become a Partner
                </button>
                {/* Change the href if your contact page uses a different path */}
                <a
                  href="/contact-us"
                  className="text-center border border-slate-600 text-white font-semibold py-3.5 px-8 rounded-xl text-sm hover:bg-slate-800 transition-all duration-200 active:scale-95"
                >
                  Talk to Our Team
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}