import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { useNavigate } from "@tanstack/react-router";
import { PackageSearch, Loader2 } from "lucide-react";
import ModalWrapper from "@/components/user/Modal";
import { useActivePostalCode } from "@/hooks/use-active-postal-code";

export interface HomeCategory {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  icon?: string | null;
}

interface SubCategory {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
}

export function CategoryVisual({ category }: { category: HomeCategory }) {
  if (category.image !== null && category.image !== undefined) {
    return (
      <img
        src={category.image}
        alt={category.name}
        className="w-full h-full object-cover"
      />
    );
  }

  if (category.icon !== null && category.icon !== undefined) {
    return (
      <span className="text-4xl" aria-hidden="true">
        {category.icon}
      </span>
    );
  }

  return (
    <PackageSearch className="h-8 w-8 text-slate-400" aria-hidden="true" />
  );
}

export function CategoriesGrid({
  isLoading,
  categories,
  onSelect,
  variant = "light",
}: {
  isLoading: boolean;
  categories: HomeCategory[];
  onSelect: (category: HomeCategory) => void;
  variant?: "light" | "dark";
}) {
  const isDark = variant === "dark";

  if (isLoading) {
    return (
      <div
        className={`flex items-center justify-center gap-2 py-10 text-sm ${
          isDark ? "text-slate-300" : "text-slate-400"
        }`}
      >
        <Loader2 size={18} className="animate-spin text-[#ff8c00]" /> Loading categories...
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <p
        className={`text-center text-sm py-10 ${
          isDark ? "text-slate-300" : "text-slate-400"
        }`}
      >
        No services available right now.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-stretch sm:justify-center gap-2.5 sm:gap-5">
      {categories.map((category) => (
        <button
          type="button"
          key={category.id}
          onClick={() => {
            onSelect(category);
          }}
          className={`group relative w-full sm:w-48 p-2.5 sm:p-3 rounded-2xl flex flex-col items-center text-center gap-2 sm:gap-3 transition-shadow duration-300 sm:shrink-0 cursor-pointer ${
            isDark
              ? "bg-white/6 hover:shadow-lg hover:shadow-black/30"
              : "bg-slate-100/70 hover:shadow-lg hover:shadow-slate-900/10"
          }`}
        >
          <div className="h-20 w-20 sm:h-42 sm:w-42 flex items-center justify-center rounded-xl overflow-hidden">
            <div className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <CategoryVisual category={category} />
            </div>
          </div>
          <span
            className={`text-xs sm:text-sm font-bold text-center capitalize leading-snug transition-colors ${
              isDark ? "text-white" : "text-slate-900"
            }`}
          >
            {category.name}
          </span>
        </button>
      ))}
    </div>
  );
}

function SubCategoriesGrid({
  isLoading,
  subCategories,
  onSelect,
}: {
  isLoading: boolean;
  subCategories: SubCategory[];
  onSelect: (sub: SubCategory) => void;
}) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-slate-400 text-sm">
        <Loader2 size={18} className="animate-spin" /> Loading sub-categories...
      </div>
    );
  }

  if (subCategories.length === 0) {
    return (
      <p className="text-sm text-slate-400 text-center py-6">
        No sub-categories available for this service yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {subCategories.map((sub) => (
        <button
          type="button"
          key={sub.id}
          onClick={() => {
            onSelect(sub);
          }}
          className="bg-slate-50 hover:bg-slate-100 rounded-xl p-4 flex flex-col items-center gap-2 transition cursor-pointer border-0"
        >
          <div className="w-20 h-20 rounded-lg overflow-hidden bg-white flex items-center justify-center">
            {sub.image !== null && sub.image !== undefined ? (
              <img
                src={sub.image}
                alt={sub.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <PackageSearch className="w-6 h-6 text-slate-400" />
            )}
          </div>
          <span className="text-sm font-medium text-center">{sub.name}</span>
        </button>
      ))}
    </div>
  );
}

export interface SelectedCategory {
  id: string;
  name: string;
}

/**
 * Sub-categories of a category, then the request form for the one picked.
 * Shared by the hero and the "our services" grid so both open it in place.
 */
export function CategoryModal({
  category,
  postalCode,
  onClose,
}: {
  category: SelectedCategory | null;
  postalCode?: string;
  onClose: () => void;
}) {
  const navigate = useNavigate();

  // Fetch sub-categories only for the currently selected category
  const { data: subCategoriesData, isLoading: subCategoriesLoading } = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: {
        page: 1,
        pageSize: 50,
        category: { id: category?.id ?? "" },
        ...(postalCode === undefined ? {} : { postalCode }),
      },
      enabled: category !== null,
    }),
  );

  // Backend doesn't filter isActive itself — do it here
  const activeSubCategories = (subCategoriesData?.items ?? []).filter(
    (sub) => sub.isActive,
  );

  return (
    <ModalWrapper isOpen={category !== null} onClose={onClose}>
      {category && (
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">{category.name}</h1>

          <SubCategoriesGrid
            isLoading={subCategoriesLoading}
            subCategories={activeSubCategories}
            onSelect={(sub) => {
              // The packages for the picked sub-category open on /service.
              void navigate({
                to: "/service",
                search: { city: "rudrapur", id: sub.id },
              });
            }}
          />
        </div>
      )}
    </ModalWrapper>
  );
}

/** Active categories, shared by the hero and the services grid (one request). */
export function useActiveCategories() {
  const postalCode = useActivePostalCode();
  const { data, isLoading } = useQuery(
    rpc.services.categories.list.queryOptions({
      input: {
        page: 1,
        pageSize: 50,
        ...(postalCode === undefined ? {} : { postalCode }),
      },
    }),
  );
  // Backend doesn't filter isActive itself — do it here
  const categories = (data?.items ?? []).filter((cat) => cat.isActive);
  return { categories, isLoading, postalCode };
}

export default function HomeServicePage() {
  const [selectedCategory, setSelectedCategory] =
    useState<SelectedCategory | null>(null);
  const { categories, isLoading, postalCode } = useActiveCategories();

  return (
    <>
      <section
        id="our-services"
        className="py-16 sm:py-20 lg:py-28 scroll-mt-6 bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              What do you need help with today?
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-500">
              Select a service below to view custom pricing and assign top-rated
              experts nearby.
            </p>
          </div>

          <div className="border p-1 py-2 sm:p-3 rounded-3xl border-gray-300 w-full">
            <CategoriesGrid
              isLoading={isLoading}
              categories={categories}
              onSelect={setSelectedCategory}
            />
          </div>
        </div>
      </section>

      <CategoryModal
        category={selectedCategory}
        postalCode={postalCode}
        onClose={() => {
          setSelectedCategory(null);
        }}
      />
    </>
  );
}
