import { ArrowLeft, ArrowRight,PackageSearch, Sparkles } from "lucide-react";
import { useHorizontalScroll } from "@/hooks/use-horizontal-scroll";
import { getDiscountPercent, useSeeAllNavigate } from '@/components/user/categoryTemplates/shared';
import type { CategoryTemplateProps } from '@/components/user/categoryTemplates/shared';

const PremiumTemplate = ({ category }: CategoryTemplateProps) => {
  const { containerRef, scroll } = useHorizontalScroll();
  const handleSeeAll = useSeeAllNavigate(category);

  if (category.packages.length === 0) {return null;}

  return (
    <section className="w-full max-w-7xl mx-auto px-6 py-3 my-3">
      <div className="flex items-center justify-between mb-8 border-b border-gray-300 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-gray-600">
            User Favorites
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-1">
            {category.name}
          </h2>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {scroll("l")}}
            className="p-3 rounded-xl border hover:bg-slate-100 active:scale-95 transition-all text-slate-500"
            aria-label="Previous"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => {scroll("r")}}
            className="p-3 rounded-xl border hover:bg-slate-100 active:scale-95 transition-all text-slate-500"
            aria-label="Next"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative">
        <div
          ref={containerRef}
          className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: "none" }}
        >
          {category.packages.map((pkg) => {
            const price = Number(pkg.discountPrice ?? pkg.basePrice);
            const discountPercent = getDiscountPercent(pkg.basePrice, pkg.discountPrice);

            return (
              <button
                key={pkg.id}
                onClick={handleSeeAll}
                className="flex-none w-[88%] md:w-[47%] lg:w-[calc(20%-19.2px)] snap-start group cursor-pointer text-left"
              >
                <div className="relative aspect-square rounded-2xl overflow-hidden mb-4 bg-slate-100 ring-1 ring-slate-200/70">
                  {pkg.image===null ? (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100">
                      <PackageSearch className="w-10 h-10 text-slate-400" />
                    </div>
                  ) : (
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      loading="lazy"
                    />
                  )}

                  {discountPercent !== null && (
                    <span className="absolute top-3 left-3 bg-emerald-500 text-slate-950 font-bold text-xs px-2.5 py-1 rounded-md shadow-md tracking-wider">
                      {discountPercent}% OFF
                    </span>
                  )}

                  {pkg.isFeatured && (
                    <span className="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-md text-amber-400 font-medium text-xs px-2.5 py-1 rounded-md flex items-center gap-1 border border-amber-400/20">
                      <Sparkles className="w-3 h-3 fill-amber-400 text-amber-400" />{" "}
                      Featured
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 px-1">
                  <h3 className="font-semibold text-base md:text-lg text-slate-700 group-hover:text-slate-950 transition-colors line-clamp-1">
                    {pkg.name}
                  </h3>

                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-lg font-bold text-black">₹{price}</span>
                    {discountPercent !== null && (
                      <span className="text-sm line-through text-slate-500">
                        ₹{pkg.basePrice}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PremiumTemplate;
