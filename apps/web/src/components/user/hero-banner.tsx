// import { authClient } from "@/lib/auth-client";
import { useNavigate } from "@tanstack/react-router";

const handleClick = () => {
  document.querySelector("#our-services")?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
};

export default function HeroBanner() {
  const navigate = useNavigate();

  // const { data, isPending } = authClient.useSession();
  // const hideBecomePartner = ["partner","admin"].includes(data?.user.role ?? "");

  const handleBecomePartnerClick = () => {
    void navigate({
      to: "/become-partner",
    });
  };

  return (
    <section className="relative w-full max-w-7xl mx-auto min-h-[75vh] flex flex-col items-center justify-center overflow-hidden bg-slate-50 py-20 px-4 sm:px-6 lg:px-8">
      {/* 1. Background Dot Grid Pattern */}
      <div
        className="absolute inset-0 z-0 opacity-60 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="absolute inset-0 w-full h-full max-w-9xl mx-auto pointer-events-none z-10">
        <div className="absolute top-[6%] sm:top-[10%] md:top-[4%] left-[25%] hidden sm:block sm:left-[22%] md:left-[38%] -translate-x-1/2 bg-white p-4 rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 w-64 pointer-events-auto animate-float">
          {/* Service Name */}
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold text-slate-800">
              AC Repair & Service
            </h4>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <img
              src="https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=100&q=80"
              alt="Electrician"
              className="w-5 h-5 rounded-full object-cover"
            />
            <span className="text-[11px] text-slate-600 font-medium">
              Rahul Kumar (Expert)
            </span>
          </div>

          {/* Service Badges */}
          <div className="flex gap-1.5 mb-3">
            <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium flex items-center gap-0.5">
              Today, 4 PM ⏰
            </span>
            <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-medium">
              Confirmed{" "}
            </span>
          </div>

          {/* Job Progress Tracker */}
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full w-[60%]" />{" "}
            {/* Professional on the way */}
          </div>
        </div>
        <div className="absolute top-[3%] sm:top-[10%] md:top-[8%] left-[25%] block sm:hidden sm:left-[22%] md:left-[30%] -translate-x-1/2 bg-white p-4 rounded-2xl shadow-xl shadow-slate-100 border border-slate-100  pointer-events-auto animate-float">
          {/* Service Name */}
          <img
            src="https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=100&q=80"
            alt="Isabella"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <h4 className="text-[11px] font-bold text-slate-800">
              Rahul Kumar (Expert)
            </h4>
            <p className="text-[10px] text-slate-400">AC Repair & Service</p>
          </div>
        </div>

        <div className="absolute top-[5%] right-[2%] sm:top-[10%] sm:right-[20%] flex items-center gap-3 bg-white p-3 rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 animate-float pointer-events-auto">
          <img
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80"
            alt="Isabella"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <h4 className="text-xs font-bold text-slate-800">Isabella Cruz</h4>
            <p className="text-[10px] text-slate-400">Setisfied Customer</p>
          </div>
        </div>

        <div className="absolute top-[75%] md:top-[22%] left-[4%] md:left-[4%] lg:top-[25%] lg:left-[9%] hidden sm:block bg-white p-5 z-10 rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 w-42 pointer-events-auto animate-float-x">
          <div className="w-8 h-8 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center mb-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
              />
            </svg>
          </div>
          <p className="text-xs text-slate-400 font-medium">Total Users</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-bold text-slate-800">356</span>
            <div className="flex -space-x-2">
              <img
                className="w-6 h-6 rounded-full border-2 border-white object-cover"
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=50&q=80"
                alt="user"
              />
              <img
                className="w-6 h-6 rounded-full border-2 border-white object-cover"
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=50&q=80"
                alt="user"
              />
            </div>
          </div>
        </div>

        <div className="absolute top-[74%] right-[3%] lg:top-[60%] lg:right-[3%] 2xl:top-[40%] 2xl:right-[3%] hidden md:block bg-white p-5 rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 w-72 pointer-events-auto animate-float-x z-10">
          <div className="flex justify-between items-start mb-4">
            {/* AC / Appliance Icon */}
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center border border-amber-100">
              <svg
                className="w-6 h-6 text-amber-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                {/* Bolt/Appliance Icon */}
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <span className="text-[11px] bg-blue-50 text-blue-600 px-2 py-1 rounded-md border border-blue-100 font-medium flex items-center gap-1">
              🎉 Booked
            </span>
          </div>

          {/* Service Detail */}
          <h4 className="text-sm font-bold text-slate-800 mb-1">
            AC Complete Piping & Repair
          </h4>
          <p className="text-xs hidden lg:block text-slate-500 leading-relaxed mb-2">
            Your slot for **Tomorrow (10:00 AM - 12:00 PM)** has been
            successfully reserved.
          </p>

          {/* Interactive Button */}
          <button className="w-full mt-2 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 transition-colors">
            View Booking Details
          </button>
        </div>

        {/* Bottom Left Blurred Widget */}
        <div className="absolute bottom-[30%] left-[65%] md:bottom-[10%] md:left-[15%]  bg-purple-600/10 backdrop-blur-md p-6 animate-float rounded-2xl w-40 h-32 border border-purple-200/20 opacity-40" />

        {/* Bottom Center Blurred Widget */}
        <div className="absolute animate-float bottom-[-5%] left-1/2 -translate-x-1/2 bg-linear-to-tr from-orange-400 to-amber-300 w-80 md:w-120 xl:w-180 h-36 rounded-2xl opacity-25 blur-xl" />
      </div>

      {/* 3. Main Center Content */}
      <div className="relative z-20 max-w-4xl text-center flex flex-col items-center justify-center px-4">
        <h1 className="text-5xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.15] max-w-3xl">
          Do more with <br />
          <span className="bg-linear-to-r from-slate-900 via-slate-800 to-slate-900 bg-clip-text text-transparent">
            Premium Serve
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-500 max-w-xl leading-relaxed">
          You can use Premium Serve for much more than just Web App. Premium
          Home Services, Expert AC Repair & Deep Cleaning on demand.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center w-full">
          <button
            onClick={handleClick}
            className="w-full sm:w-auto bg-[#ff8c00] text-white font-semibold py-3.5 px-8 rounded-xl text-sm hover:bg-orange-600 transition-all duration-200 shadow-lg shadow-orange-500/20 active:scale-95"
          >
            Book a Service
          </button>
          {
            <button
              onClick={handleBecomePartnerClick}
              className="w-full sm:w-auto bg-white border border-slate-200 text-slate-700 font-semibold py-3.5 px-8 rounded-xl text-sm hover:bg-slate-50 transition-all duration-200 active:scale-95"
            >
              Become a Partner
            </button>
          }
        </div>
      </div>
    </section>
  );
}
