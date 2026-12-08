import { ChevronLeft,PackageSearch, ChevronRight, Sparkles, ArrowUpRight } from "lucide-react";
import { useHorizontalScroll } from "@/hooks/use-horizontal-scroll";
import { getDiscountPercent, useSeeAllNavigate } from '@/components/user/categoryTemplates/shared';
import type { CategoryTemplateProps } from '@/components/user/categoryTemplates/shared';

const ApplianceTemplate = ({ category }: CategoryTemplateProps) => {
  const { containerRef, scroll } = useHorizontalScroll();
  const handleSeeAll = useSeeAllNavigate(category);

  if (category.packages.length === 0) {return null;}

  return (
    <section className="relative w-full max-w-7xl mx-auto px-6 py-5 mt-5 bg-white select-none group">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            {category.name}
          </h2>
        </div>

        <button
          onClick={handleSeeAll}
          className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors border border-slate-200 hover:border-indigo-200 px-4 py-2 rounded-xl shadow-sm"
        >
          See all <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="relative">
        <button
          onClick={() => {scroll("l")}}
          className="absolute left-5.5 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border border-slate-100 hover:bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>

        <div
          ref={containerRef}
          className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4"
          style={{ scrollbarWidth: "none" }}
        >
          {category.packages.map((pkg) => {
            const price = Number(pkg.discountPrice ?? pkg.basePrice);
            const discountPercent = getDiscountPercent(pkg.basePrice, pkg.discountPrice);

            return (
              <button
                key={pkg.id}
                onClick={handleSeeAll}
                className="flex-none w-[85%] md:w-[46%] lg:w-[calc(33.333%-16px)] snap-start rounded-2xl p-3 transition-shadow duration-300 flex flex-col text-left"
              >
                <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-200">
                  {pkg.image===null ? (
                    <div className="w-full h-full flex items-center justify-center bg-slate-300">
                      <PackageSearch className="w-10 h-10 text-slate-500" />
                    </div>
                  ) : (
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="w-full h-full object-cover transform hover:scale-102 transition-transform duration-300"
                      loading="lazy"
                    />
                  )}

                  {pkg.isFeatured && (
                    <div className="absolute top-3 left-3 bg-white/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-800 flex items-center gap-1 shadow-sm border border-white/20">
                      <Sparkles className="w-3 h-3 text-indigo-500 fill-indigo-500" />{" "}
                      FEATURED
                    </div>
                  )}
                </div>

                <div className="mt-3 px-1 flex flex-col gap-3">
                  <h3 className="font-semibold text-slate-800 text-base md:text-lg leading-snug line-clamp-2">
                    {pkg.name}
                  </h3>

                  <div className="flex items-baseline gap-2 mt-1 pt-1 border-t border-slate-200/60">
                    <span className="text-xl font-extrabold text-slate-900">
                      ₹{price}
                    </span>
                    {discountPercent !== null && (
                      <span className="text-sm line-through text-slate-400 font-medium">
                        ₹{pkg.basePrice}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => {scroll("r")}}
          className="absolute right-5.5 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border border-slate-100 hover:bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          <ChevronRight className="w-5 h-5 text-slate-600" />
        </button>
      </div>
    </section>
  );
};

export default ApplianceTemplate;
