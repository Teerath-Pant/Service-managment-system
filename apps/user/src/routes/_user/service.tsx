import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  CheckCircle2,
  Clock,
  Loader2,
  PackageSearch,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useState } from "react";
import ModalWrapper from "@/components/user/Modal";
import AllSubCategories from "@/components/user/all-sub-categories";
import PackageDetailsModal from "@/components/user/package-details-modal";
import type { PackageDetailsData } from "@/components/user/package-details-modal";
import { useCart } from "@/hooks/use-cart";


export const Route = createFileRoute("/_user/service")({
  // validateSearch: (search): { city: string; id?: string; slug?: string } => ({
  //   city: String(search.city) ?? "default",
  //   id: search.id ? String(search.id) : undefined,
  //   slug: search.slug ? String(search.slug) : undefined,
  // }),
  validateSearch: (search): { city: string; id?: string; slug?: string } => ({
    city: typeof search.city === "string" ? search.city : "default",
    id: typeof search.id === "string" ? search.id : undefined,
    slug: typeof search.slug === "string" ? search.slug : undefined,
  }),
  component: ServiceDetailsPage,
});

const getSubCategorySearch = (
  id: string | undefined,
  slug: string | undefined,
) => {
  let subCategorySearch: { id: string } | { slug: string } | undefined;

  if (typeof id === "string") {
    subCategorySearch = { id };
  } else if (typeof slug === "string") {
    subCategorySearch = { slug };
  }

  return subCategorySearch;
};

function ServiceDetailsPage() {
  const { session } = Route.useRouteContext();
  const cart = useCart(session);

  const [selectedPackage, setSelectedPackage] =
    useState<PackageDetailsData | null>(null);

  const { id, slug } = Route.useSearch();
  // const subCategorySearch =
  //   id === undefined ? (slug === undefined ? undefined : { slug }) : { id };

  const subCategorySearch = getSubCategorySearch(id, slug);

  const { data: subCategory, isLoading: subCategoryLoading } = useQuery(
    rpc.services.subCategories.get.queryOptions({
      input: subCategorySearch ?? { id: "" },
      enabled: subCategorySearch !== undefined,
    }),
  );

  const { data: packagesData, isLoading: packagesLoading } = useQuery(
    rpc.services.packages.list.queryOptions({
      input: {
        page: 1,
        pageSize: 50,
        subCategory: { id: subCategory?.id ?? "" },
      },
      enabled: subCategory !== undefined,
    }),
  );

  const activePackages = (packagesData?.items ?? []).filter(
    (pkg) => pkg.isActive,
  );

  // No sub-category picked: list them all to choose from.
  if (subCategorySearch === undefined) {
    return <AllSubCategories />;
  }

  if (subCategoryLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2 text-slate-400 text-sm">
        <Loader2 size={18} className="animate-spin" /> Loading service...
      </div>
    );
  }

  if (!subCategory) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-400 text-sm">
        Service not found.
      </div>
    );
  }

  let packagesContent: React.ReactNode;

  if (packagesLoading) {
    packagesContent = (
      <div className="flex items-center justify-center gap-2 py-10 text-slate-400 text-sm">
        <Loader2 size={18} className="animate-spin" /> Loading packages...
      </div>
    );
  } else if (activePackages.length === 0) {
    packagesContent = (
      <p className="text-sm text-slate-400 text-center py-10">
        No packages available for this service yet.
      </p>
    );
  } else {
    packagesContent = (
      <div className="divide-y divide-slate-100">
        {activePackages.map((pkg) => {
          const quantity = cart.getQuantity(pkg.id);
          const price = Number(pkg.discountPrice ?? pkg.basePrice);
          const hasDiscount = Boolean(pkg.discountPrice);

          return (
            <div
              key={pkg.id}
              className="py-6 sm:py-8 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:justify-between gap-4 sm:gap-6"
            >
              <div className="flex sm:hidden items-center gap-4">
                <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center">
                  {pkg.image === null ? (
                    <PackageSearch className="w-7 h-7 text-slate-300" />
                  ) : (
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <h3 className="font-bold text-base text-slate-900 leading-snug">
                  {pkg.name}
                </h3>
              </div>

              <div className="flex-1 space-y-2 min-w-0">
                <h3 className="hidden sm:block font-bold text-lg text-slate-900 leading-snug">
                  {pkg.name}
                </h3>

                <p className="text-sm font-medium text-slate-500 pt-1">
                  Starts at{" "}
                  <span className="text-base font-bold text-slate-900">
                    ₹{price}
                  </span>
                  {hasDiscount && (
                    <span className="text-slate-400 line-through ml-2 text-sm">
                      ₹{pkg.basePrice}
                    </span>
                  )}
                </p>

                {pkg.description !== null && (
                  <p className="text-xs text-slate-500 leading-relaxed pt-1 line-clamp-2">
                    {pkg.description}
                  </p>
                )}

                <p className="flex items-center gap-1.5 text-xs text-slate-400 pt-1">
                  <Clock size={12} /> {pkg.durationMinutes} mins
                </p>

                <button
                  onClick={() => {
                    setSelectedPackage(pkg);
                  }}
                  className="flex items-center text-[#ff8c00] gap-1.5 text-sm underline pt-1"
                >
                  View More
                </button>
              </div>

              <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-start gap-3 sm:gap-0 shrink-0 w-full sm:w-auto">
                <div className="hidden sm:flex w-28 h-28 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 items-center justify-center">
                  {pkg.image === null ? (
                    <PackageSearch className="w-8 h-8 text-slate-300" />
                  ) : (
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="relative sm:-mt-4 z-10 w-28 sm:w-24 flex justify-center">
                  {quantity > 0 ? (
                    <div className="w-full bg-white text-[#ff8c00] font-bold py-1.5 px-3 border border-slate-200 rounded-lg shadow-sm text-sm flex items-center justify-between">
                      <button
                        onClick={() => {
                          cart.setQuantity(pkg, quantity - 1);
                        }}
                        className="px-2 hover:bg-slate-100 rounded"
                      >
                        -
                      </button>
                      <span>{quantity}</span>
                      <button
                        onClick={() => {
                          cart.setQuantity(pkg, quantity + 1);
                        }}
                        className="px-2 hover:bg-slate-100 rounded"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        cart.setQuantity(pkg, 1);
                      }}
                      className="w-full bg-white text-[#ff8c00] font-bold py-1.5 px-3 border border-slate-200 rounded-lg shadow-sm text-sm hover:bg-slate-50 hover:border-slate-300 transition-all text-center"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-white text-slate-900 font-sans antialiased">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-2 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* ================= LEFT SIDEBAR ================= */}
          <div className="lg:col-span-3 lg:sticky lg:top-22 h-fit space-y-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-tight">
                {subCategory.name}
              </h1>
              {subCategory.description !== null &&
                subCategory.description !== "" && (
                  <p className="text-sm text-slate-500 mt-2">
                    {subCategory.description}
                  </p>
                )}
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-700">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">
                    Service quality
                  </p>
                  <p className="text-sm font-semibold text-slate-800">
                    Verified professionals only
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/"
              hash="our-services"
              className="block text-center w-full bg-[#ff8c00] text-white font-semibold py-3 px-4 rounded-xl shadow-sm hover:bg-orange-600 active:scale-[0.98] transition-all"
            >
              View Services
            </Link>
          </div>

          {/* ================= MIDDLE CONTENT BLOCK ================= */}
          <div className="lg:col-span-6 space-y-10 lg:border-l lg:border-r border-slate-100 px-0 md:px-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-950 mb-6 tracking-tight">
                Available Options
              </h2>
              {packagesContent}
            </div>
          </div>

          {/* ================= RIGHT SIDEBAR ================= */}
          <div className="lg:col-span-3 lg:sticky lg:top-22 h-fit space-y-6">
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-lg text-slate-900 tracking-tight">
                  UC Promise
                </h4>
                <div className="w-8 h-8 rounded-full bg-green-50 border border-green-100 flex items-center justify-center text-green-600 font-black text-[9px] shadow-inner">
                  ★
                </div>
              </div>

              <ul className="space-y-3">
                {[
                  "Verified Professionals",
                  "Hassle Free Booking",
                  "Transparent Pricing",
                ].map((text) => (
                  <li
                    key={text}
                    className="flex items-center gap-2.5 text-sm font-medium text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center min-h-45">
              {cart.totalCount === 0 ? (
                <>
                  <div className="p-4 bg-slate-50 rounded-full text-slate-300 relative">
                    <ShoppingBag className="w-8 h-8" />
                    <span className="absolute bottom-3 right-3 flex h-2 w-2 rounded-full bg-[#ff8c00]"></span>
                  </div>
                  <p className="text-sm font-semibold text-slate-400 mt-4">
                    No items in your cart
                  </p>
                </>
              ) : (
                <div className="space-y-3 w-full">
                  <div className="p-3 bg-orange-50 rounded-full text-[#ff8c00] w-fit mx-auto">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    You have {cart.totalCount} service
                    {cart.totalCount > 1 ? "s" : ""} added!
                  </p>
                  <p className="text-sm font-bold text-[#ff8c00]">
                    Total: ₹{cart.totalAmount}
                  </p>
                  <Link
                    to="/cart"
                    className="w-full bg-[#ff8c00] text-white text-xs font-bold py-2 rounded-lg shadow-sm flex justify-center hover:bg-orange-600 transition-colors"
                  >
                    View Cart
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ModalWrapper
        isOpen={selectedPackage !== null}
        onClose={() => {
          setSelectedPackage(null);
        }}
      >
        {selectedPackage && (
          <PackageDetailsModal
            pkg={selectedPackage}
            imageSrc={subCategory.image}
            quantity={cart.getQuantity(selectedPackage.id)}
            onAdd={() => {
              cart.setQuantity(
                selectedPackage,
                cart.getQuantity(selectedPackage.id) + 1,
              );
            }}
            onDecrease={() => {
              cart.setQuantity(
                selectedPackage,
                cart.getQuantity(selectedPackage.id) - 1,
              );
            }}
          />
        )}
      </ModalWrapper>
    </>
  );
}
