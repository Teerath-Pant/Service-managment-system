import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { SplitTextHeading } from "@/components/user/motion-primitives";
import { useActivePostalCode } from "@/hooks/use-active-postal-code";

// Cycled over the banners so neighbouring cards differ, as the old fixed cards did.
const GRADIENTS = [
  "from-[#2e1d18] to-[#1c120e]",
  "from-[#005f6b] to-[#004852]",
  "from-[#738a27] to-[#5b6e1e]",
  "from-[#4a154b] to-[#300d31]",
  "from-[#1a365d] to-[#0f2037]",
  "from-[#2d3748] to-[#1a202c]",
];

const OffersCarousel: React.FC = () => {
  const postalCode = useActivePostalCode();
  // The banners staff and admin add, for the area the visitor is browsing.
  const { data: banners } = useQuery(
    rpc.banners.forHome.queryOptions({
      input: postalCode === undefined ? {} : { postalCode },
    }),
  );
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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
  // Nothing added for this area: no section at all, rather than made-up offers.
  if (banners === undefined || banners.length === 0) {
    return null;
  }

  return (
    <section className="relative w-full max-w-7xl mx-auto px-4 py-8 select-none">
      <SplitTextHeading
        as="h2"
        text="Offers & discounts"
        highlightWords={["discounts"]}
        className="text-2xl font-bold text-slate-900 mb-6 tracking-tight"
      />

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
          {banners.map((item, index) => (
            <div
              key={item.id}
              className="flex-none w-[85%] md:w-[47%] lg:w-[calc(33.333%-14px)] snap-start rounded-2xl overflow-hidden shadow-sm border border-slate-100/50 flex aspect-[2.1/1]"
            >
              {/* Left Content Column */}
              <div
                className={`flex-1 bg-linear-to-br ${GRADIENTS[index % GRADIENTS.length]} p-5 flex flex-col justify-between text-white`}
              >
                <div>
                  <h3 className="text-base md:text-lg font-bold leading-snug drop-shadow-sm line-clamp-2">
                    {item.title}
                  </h3>
                  {item.subtitle !== null && item.subtitle !== "" && (
                    <p className="text-xs text-white/80 mt-1 font-medium">
                      {item.subtitle}
                    </p>
                  )}
                </div>
                <div>
                  {/* Straight to the services on this page: anyone can look at a
                      service and its price, and is asked to sign in only when booking. */}
                  {item.subCategoryId === null ? (
                    <Link
                      to="/"
                      hash="our-services"
                      className="inline-block bg-white text-slate-900 font-semibold px-3 py-1.5 rounded-lg text-xs hover:bg-slate-100 transition-colors shadow-sm"
                    >
                      Book now
                    </Link>
                  ) : (
                    <Link
                      to="/service"
                      search={{ city: "rudrapur", id: item.subCategoryId }}
                      className="inline-block bg-white text-slate-900 font-semibold px-3 py-1.5 rounded-lg text-xs hover:bg-slate-100 transition-colors shadow-sm"
                    >
                      Book now
                    </Link>
                  )}
                </div>
              </div>

              {/* Right Image Column: a banner may have no photo */}
              {item.image !== null && (
                <div className="flex-1 w-1/2 relative bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}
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
