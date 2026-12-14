import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "What is Premium Serve?",
    answer:
      "Premium Serve is a home services platform where you can book verified professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control. You see the price before you confirm, and you can follow the job until it's done.",
  },
  {
    question: "Which home services can I book on Premium Serve?",
    answer:
      "You can book AC repair and servicing, plumbers, electricians, home deep cleaning, house painting and pest control. Each service lists its own tasks, such as AC gas refilling, tap repair, fan installation or sofa cleaning.",
  },
  {
    question: "How do I book a home service on Premium Serve?",
    answer:
      "Pick the service, check the price, and choose a time slot. A verified professional is assigned to your booking, and you can follow it from the request to the final payment.",
  },
  {
    question: "Will I get the price before the professional arrives?",
    answer:
      "Yes. You see the price for all services before confirming the booking. If additional parts or labor are necessary, the professional will provide you with the additional cost for your approval.",
  },
  {
    question: "Can I book a plumber or electrician on the same day?",
    answer:
      "Yes, we can offer same-day slots for urgent jobs such as a burst pipe, leak or power fault. Availability depends on how many professionals are available in your area at that time.",
  },
  {
    question: "How often should I get my AC serviced?",
    answer:
      "Most homes should service their AC at least once a year, ideally before summer starts. If you run it for long hours every day, a service every three to four months keeps it cooling well and helps catch problems early.",
  },
  {
    question: "What does home deep cleaning include?",
    answer:
      "Our deep cleaning services can include kitchen degreasing, bathroom descaling, fan and light dusting, floor scrubbing, and cleaning inside cupboards and windows. You can book a full home deep clean or only the rooms you need.",
  },
  {
    question: "Where does Premium Serve operate?",
    answer:
      "Premium Serve serves selected cities and areas. When you book, enter your location to see the services and time slots available in your area.",
  },
  {
    question: "How do I become a service professional at Premium Serve?",
    answer:
      "Click Become a Partner and enter your details. Once you are verified, you can start receiving bookings from customers in your area and manage your jobs through the Premium Serve app.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="relative overflow-hidden bg-[#fffaf4] py-20 sm:py-24 lg:py-28">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-orange-200/30 blur-[100px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-amber-100/50 blur-[110px]" />

      <div className="relative mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="mb-8 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-sm font-bold text-[#c96a16] shadow-sm">
            <HelpCircle size={16} />
            Got questions?
          </div>

          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Frequently asked questions about{" "}
            <span className="text-[#e87916]">Premium Serve home services</span>
          </h2>

          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            Find answers to common questions about booking home services,
            pricing, professionals and how Premium Serve works.
          </p>
        </div>

        {/* FAQ accordion */}
        <div className="mx-auto max-w-[1500px] space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                  isOpen
                    ? "border-orange-200 shadow-[0_12px_35px_rgba(234,120,22,0.09)]"
                    : "border-slate-200/80 shadow-[0_3px_12px_rgba(15,23,42,0.025)] hover:border-orange-200 hover:shadow-md"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-7 sm:py-6"
                >
                  <span className="flex items-center gap-4">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors ${
                        isOpen
                          ? "bg-orange-500 text-white"
                          : "bg-orange-50 text-[#d97706]"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span
                      className={`text-base font-bold leading-7 sm:text-lg ${
                        isOpen ? "text-[#c96a16]" : "text-slate-800"
                      }`}
                    >
                      {faq.question}
                    </span>
                  </span>

                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                      isOpen
                        ? "rotate-180 bg-orange-100 text-orange-600"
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
                    <div className="ml-[4.25rem] mr-5 border-t border-orange-100/80 pb-6 pt-4 sm:ml-[5.25rem] sm:mr-7">
                      <p className="text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
