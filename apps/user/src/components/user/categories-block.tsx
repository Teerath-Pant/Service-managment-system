import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CategoriesGrid,
  CategoryModal,
  useActiveCategories,
} from "@/components/user/home-service-page";
import type { SelectedCategory } from "@/components/user/home-service-page";

/**
 * "What do you need help with today?": every active category. Picking one
 * opens its sub-categories, then the service page. Lives on the services page.
 */
export default function CategoriesBlock() {
  const [selectedCategory, setSelectedCategory] =
    useState<SelectedCategory | null>(null);
  const { categories, isLoading } = useActiveCategories();

  return (
    <>
      <section
        id="all-services"
        className="scroll-mt-20 bg-slate-50 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              What do you need help with today?
            </h2>
            <p className="mt-3 text-base text-slate-500 sm:text-lg">
              Select a service below to view custom pricing and assign
              top-rated experts nearby.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
            <CategoriesGrid
              variant="light"
              isLoading={isLoading}
              categories={categories}
              onSelect={setSelectedCategory}
            />
          </div>

          <p className="mt-10 text-center text-base leading-relaxed text-slate-500 sm:text-lg">
            Can&apos;t find what you need?{" "}
            <Link
              to="/contact-us"
              className="font-semibold text-[#ff8c00] transition-colors duration-200 hover:text-orange-600"
            >
              Tell us the job →
            </Link>{" "}
            and we&apos;ll match you with the right professional.
          </p>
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
