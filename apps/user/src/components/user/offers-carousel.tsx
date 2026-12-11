import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { authClient } from "@shared/lib/auth-client";

interface OfferItem {
  id: number;
  title: string;
  subtitle?: string;
  ctaText: string;
  bgGradient: string;
  imageSrc: string;
}

const OFFERS_DATA: OfferItem[] = [
  {
    id: 1,
    title: "Sofa deep cleaning",
    subtitle: "starting at ₹569",
    ctaText: "Book now",
    bgGradient: "from-[#2e1d18] to-[#1c120e]",
    imageSrc:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=600",
  },
  {
    id: 2,
    title: "Shine your bathroom deserves",
    ctaText: "Book now",
    bgGradient: "from-[#005f6b] to-[#004852]",
    imageSrc:
      "https://images.unsplash.com/photo-1620626011761-996317b8d101?q=80&w=600",
  },
  {
    id: 3,
    title: "Relax & rejuvenate at home",
    subtitle: "Spa for women",
    ctaText: "Book now",
    bgGradient: "from-[#738a27] to-[#5b6e1e]",
    imageSrc:
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=600",
  },
  // Testing ke liye 3 aur cards add kiye hain taaki next page dikhe
  {
    id: 4,
    title: "Kitchen deep cleaning",
    subtitle: "starting at ₹999",
    ctaText: "Book now",
    bgGradient: "from-[#4a154b] to-[#300d31]",
    imageSrc:
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600",
  },
  {
    id: 5,
    title: "AC Service & Repair",
    subtitle: "Up to 40% off",
    ctaText: "Book now",
    bgGradient: "from-[#1a365d] to-[#0f2037]",
    imageSrc:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=600",
  },
  {
    id: 6,
    title: "Home Painting",
    subtitle: "Free consultation",
    ctaText: "Book now",
    bgGradient: "from-[#2d3748] to-[#1a202c]",
    imageSrc:
      "https://images.unsplash.com/photo-1562259949-e8e7689d7828?q=80&w=600",
  },
];

const OffersCarousel: React.FC = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { data: session } = authClient.useSession();
  const isCustomer = session?.user.role === "customer";

  // const handleScroll = (direction: 'left' | 'right') => {
  //   if (scrollContainerRef.current) {
  //     const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
  //     const scrollAmount = clientWidth;

  //     if (direction === 'left') {
  //       // Agar pehle page par hain, toh aakhri page par jump karega
  //       if (scrollLeft <= 20) {
  //         scrollContainerRef.current.scrollTo({
  //           left: scrollWidth - clientWidth,
  //           behavior: 'smooth',
  //         });
  //       } else {
  //         scrollContainerRef.current.scrollTo({
  //           left: scrollLeft - scrollAmount,
  //           behavior: 'smooth',
  //         });
  //       }
  //     } else {
  //       if (scrollLeft + clientWidth >= scrollWidth - 20) {
  //         scrollContainerRef.current.scrollTo({
  //           left: 0,
  //           behavior: 'smooth',
  //         });
  //       } else {
  //         scrollContainerRef.current.scrollTo({
  //           left: scrollLeft + scrollAmount,
  //           behavior: 'smooth',
  //         });
  //       }
  //     }
  //   }
  // };

  const handleScroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } =
        scrollContainerRef.current;
      const scrollAmount = clientWidth;

      if (direction === "left") {
        // Agar pehle page par hain, toh aakhri page par jump karega
        if (scrollLeft <= 20) {
          scrollContainerRef.current.scrollTo({
            left: scrollWidth - clientWidth,
            behavior: "smooth",
          });
        } else {
          scrollContainerRef.current.scrollTo({
            left: scrollLeft - scrollAmount,
            behavior: "smooth",
          });
        }
      } else if (scrollLeft + clientWidth >= scrollWidth - 20) {
        scrollContainerRef.current.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      } else {
        scrollContainerRef.current.scrollTo({
          left: scrollLeft + scrollAmount,
          behavior: "smooth",
        });
      }
    }
  };
  return (
    <section className="relative w-full max-w-7xl mx-auto px-4 py-8 select-none">
      <h2 className="text-2xl font-bold text-slate-900 mb-6 tracking-tight">
        Offers & discounts
      </h2>

      <div className="relative group">
        {/* Left Arrow Button */}
        <button
          onClick={() => {
            handleScroll("left");
          }}
          className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-lg border border-slate-100 hover:bg-slate-50 active:scale-95 transition-all duration-200"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-5 h-5 text-slate-700" />
        </button>

        {/* Scroll Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-5 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {OFFERS_DATA.map((item) => (
            <div
              key={item.id}
              className="flex-none w-[85%] md:w-[47%] lg:w-[calc(33.333%-14px)] snap-start rounded-2xl overflow-hidden shadow-sm border border-slate-100/50 flex aspect-[2.1/1]"
            >
              {/* Left Content Column */}
              <div
                className={`flex-1 bg-linear-to-br ${item.bgGradient} p-5 flex flex-col justify-between text-white`}
              >
                <div>
                  <h3 className="text-base md:text-lg font-bold leading-snug drop-shadow-sm line-clamp-2">
                    {item.title}
                  </h3>
                  {item.subtitle !== undefined && item.subtitle !== null && (
                    <p className="text-xs text-white/80 mt-1 font-medium">
                      {item.subtitle}
                    </p>
                  )}
                </div>
                <div>
                  {/* Visitors register first; a signed-in customer goes
                      straight to the services (signup would bounce them). */}
                  <Link
                    to={isCustomer ? "/service" : "/signup"}
                    className="inline-block bg-white text-slate-900 font-semibold px-3 py-1.5 rounded-lg text-xs hover:bg-slate-100 transition-colors shadow-sm"
                  >
                    {item.ctaText}
                  </Link>
                </div>
              </div>

              {/* Right Image Column */}
              <div className="flex-1 w-1/2 relative bg-slate-100">
                <img
                  src={item.imageSrc}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Right Arrow Button */}
        <button
          onClick={() => {
            handleScroll("right");
          }}
          className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-lg border border-slate-100 hover:bg-slate-50 active:scale-95 transition-all duration-200"
          aria-label="Next slide"
        >
          <ChevronRight className="w-5 h-5 text-slate-700" />
        </button>
      </div>
    </section>
  );
};

export default OffersCarousel;
