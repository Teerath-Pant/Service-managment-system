import { ChevronLeft,PackageSearch, ChevronRight, Sparkles, ArrowUpRight } from "lucide-react";
import { useHorizontalScroll } from "@/hooks/use-horizontal-scroll";
import { getDiscountPercent, useSeeAllNavigate } from '@/components/user/categoryTemplates/shared';
import type { CategoryTemplateProps } from '@/components/user/categoryTemplates/shared';

const CyanOverlayTemplate = ({ category }: CategoryTemplateProps) => {
  const { containerRef, scroll } = useHorizontalScroll();
  const handleSeeAll = useSeeAllNavigate(category);

  if (category.packages.length === 0) {return null;}

  return (
    <section className="relative w-full max-w-7xl mx-auto px-6 py-6 sm:py-10 bg-white group">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-950 tracking-tight">
            {category.name}
          </h2>
          <p className="text-sm text-cyan-600 font-medium mt-1">
            ✨ Trusted professionals, quality guaranteed
          </p>
        </div>

        <button
          onClick={handleSeeAll}
          className="flex items-center gap-1 text-sm font-semibold text-cyan-600 hover:text-cyan-700 border border-slate-200 px-4 py-2 rounded-xl shadow-sm"
        >
          See all <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="relative">
        <button
          onClick={() => {scroll("l")}}
          className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border opacity-0 group-hover:opacity-100 transition"
        >
          <ChevronLeft className="w-5 h-5 text-slate-700" />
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
                className="flex-none w-[85%] md:w-[46%] xl:w-[calc((100%-96px)/5)] h-95 snap-start rounded-2xl overflow-hidden relative group/card shadow-md text-left bg-slate-100 ring-1 ring-slate-200/70"
              >
                {pkg.image===null ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
                    <PackageSearch className="w-10 h-10 text-slate-400" />
                  </div>
                ) : (
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
                  />
                )}

                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/25 to-transparent" />

                {pkg.isFeatured && (
                  <div className="absolute top-3 left-3 z-20 bg-white/90 backdrop-blur px-2.5 py-1 rounded-lg text-[11px] font-bold text-cyan-800 flex items-center gap-1 shadow-sm">
                    <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
                    FEATURED
                  </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 z-10 p-5 text-white">
                  <h3 className="font-bold text-lg leading-tight line-clamp-2">
                    {pkg.name}
                  </h3>

                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-2xl font-bold">₹{price}</span>
                    {discountPercent !== null && (
                      <span className="text-sm text-white/70 line-through">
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
          className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border opacity-0 group-hover:opacity-100 transition"
        >
          <ChevronRight className="w-5 h-5 text-slate-700" />
        </button>
      </div>
    </section>
  );
};

export default CyanOverlayTemplate;
