import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { FadeIn, SplitTextHeading } from "@/components/user/motion-primitives";
import {
  CategoriesGrid,
  CategoryModal,
  useActiveCategories,
} from "@/components/user/home-service-page";
import type { SelectedCategory } from "@/components/user/home-service-page";

export default function HomeAboutSection() {
  const [selectedCategory, setSelectedCategory] =
    useState<SelectedCategory | null>(null);
  const { categories, isLoading } = useActiveCategories();

  return (
    <>
      <section
        id="our-services"
        className="relative w-full overflow-hidden bg-slate-50 py-16 sm:py-20 scroll-mt-6"
      >
        {/* dot grid, same as the original */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 opacity-50 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 max-w-375 mx-auto px-4 sm:px-6 lg:px-8">
          {/* ---- Intro ---- */}
          <div className="max-w-2xl">
            <SplitTextHeading
              as="h2"
              text="Home services we provide in Rudrapur"
              highlightWords={["Rudrapur"]}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]"
            />
            <p className="mt-4 text-base sm:text-lg text-slate-500 leading-relaxed">
              Pick a service to see its price and slots available in your area.
            </p>
          </div>

          {/* ---- Pick a service ---- */}
          <FadeIn delay={0.08} className="mt-10">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-3 sm:p-6 shadow-sm">
              <CategoriesGrid
                variant="light"
                isLoading={isLoading}
                categories={categories}
                onSelect={setSelectedCategory}
              />
            </div>

            {/* ---- Not listed ---- */}
            <p className="mt-10 text-center text-base sm:text-lg text-slate-500 leading-relaxed">
              Can&apos;t find what you need?{" "}
              <Link
                to="/contact-us"
                className="font-semibold text-[#2B49F8] hover:text-blue-700 transition-colors duration-200"
              >
                Tell us the job →
              </Link>{" "}
              and we&apos;ll match you with the right professional.
            </p>
          </FadeIn>
        </div>
      </section>

      <CategoryModal
        category={selectedCategory}
        onClose={() => {
          setSelectedCategory(null);
        }}
      />
    </>
  );
}
