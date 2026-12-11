import { useNavigate } from "@tanstack/react-router";
import { Bug, Paintbrush, Sparkles, Wind, Wrench, Zap } from "lucide-react";
import { authClient } from "@shared/lib/auth-client";

const services = [
  {
    title: "AC repair and service",
    text: "If your AC is blowing warm air, leaking water or making a racket, book an AC repair and a technician will find the fault and fix it. We also handle routine AC servicing, gas refilling and installation for split and window units. A service before summer usually keeps the cooling strong and the bills down.",
    cta: "Book AC Service",
    icon: Wind,
    tile: "bg-amber-50 text-amber-600 border-amber-100",
  },
  {
    title: "Plumber near you",
    text: "Leaking taps, blocked drains, a running toilet, low water pressure: our plumbers deal with the everyday problems and the urgent ones. They do tap repair, leakage repair, pipe fitting and bathroom fittings. If water is coming through the ceiling, choose the earliest slot.",
    cta: "Book a Plumber",
    icon: Wrench,
    tile: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  {
    title: "Electrician near you",
    text: "Our electricians install fans, lights and switches, replace faulty sockets and switchboards, and track down wiring problems. If your MCB keeps tripping or a socket smells of burning, switch it off and book an electrician before you use it again.",
    cta: "Book an Electrician",
    icon: Zap,
    tile: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    title: "Home deep cleaning",
    text: "Deep cleaning gets to the places a daily sweep misses: grease on the kitchen tiles, scale in the bathroom, dust on the fan blades. Book a full home deep clean, or just the kitchen, the bathroom or the sofa. It works well before a festival, after renovation work, or when you move into a new flat.",
    cta: "Book Deep Cleaning",
    icon: Sparkles,
    tile: "bg-purple-50 text-purple-600 border-purple-100",
  },
  {
    title: "House painting",
    text: "From one feature wall to a full home, our painters do interior and exterior painting. They cover the furniture, prepare the walls and clean up when they finish. You get the quote before work starts, so the cost doesn't change halfway through.",
    cta: "Get a Painting Quote",
    icon: Paintbrush,
    tile: "bg-rose-50 text-rose-600 border-rose-100",
  },
  {
    title: "Pest control",
    text: "Cockroaches in the kitchen, termites in the woodwork, bed bugs that keep coming back: our pest control professionals treat each one with the right method. Ask about termite treatment early, since the damage spreads before you notice it.",
    cta: "Book Pest Control",
    icon: Bug,
    tile: "bg-cyan-50 text-cyan-600 border-cyan-100",
  },
];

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

  return (
    <section
      id="our-services"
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

      <div className="relative z-10 max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ---- Intro: text + illustration ---- */}
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Home services we provide in{" "}
              <span className="text-[#ff8c00]">Your City</span>
            </h2>
            <p className="mt-5 text-base sm:text-lg text-slate-500 leading-relaxed">
              Pick a service to see its price and slots available in your area.
            </p>
          </div>

          {/* <div className="relative mx-auto w-full max-w-4xl aspect-10/9">
            <img src="/about.png" alt="Illustration of a home with its AC unit" className="w-full h-full object-contain" />
          </div> */}
        </div>

        {/* ---- Services ---- */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const ServiceIcon = service.icon;
            return (
              <div
                key={service.title}
                className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 flex flex-col"
              >
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center ${service.tile}`}
                >
                  <ServiceIcon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-base font-bold text-slate-900">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed grow">
                  {service.text}
                </p>
                <button
                  onClick={handleBookClick}
                  className="mt-6 self-start bg-[#ff8c00] text-white font-semibold py-3.5 px-8 rounded-xl text-sm hover:bg-orange-600 transition-all duration-200 shadow-lg shadow-orange-500/20 active:scale-95"
                >
                  {service.cta}
                </button>
              </div>
            );
          })}
        </div>

        {/* ---- Not listed ---- */}
        <p className="mt-12 text-center text-base sm:text-lg text-slate-500 leading-relaxed">
          Can&apos;t find what you need?{" "}
          {/* Change the href if your contact page uses a different path */}
          <a
            href="/contact-us"
            className="font-semibold text-[#ff8c00] hover:text-orange-600 transition-colors duration-200"
          >
            Tell us the job →
          </a>{" "}
          and we&apos;ll match you with the right professional.
        </p>
      </div>
    </section>
  );
}