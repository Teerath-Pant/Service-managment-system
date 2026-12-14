import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  PackageSearch,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useState } from "react";
import ModalWrapper from "@/components/user/Modal";
import AllSubCategories from "@/components/user/all-sub-categories";
import PackageDetailsModal from "@/components/user/package-details-modal";
import type { PackageDetailsData } from "@/components/user/package-details-modal";
import ServiceRequest from "@/components/user/service-request";
import { useCart } from "@/hooks/use-cart";
import { useActiveCategories } from "@/components/user/home-service-page";

export const Route = createFileRoute("/_user/service")({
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

type SubItem = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
};

const SubThumb = ({
  sub,
  className,
}: {
  sub: { name: string; image: string | null };
  className: string;
}) => (
  <div
    className={`${className} shrink-0 overflow-hidden bg-slate-100 flex items-center justify-center`}
  >
    {sub.image === null ? (
      <PackageSearch className="h-1/2 w-1/2 text-slate-300" />
    ) : (
      <img
        src={sub.image}
        alt={sub.name}
        className="h-full w-full object-cover"
      />
    )}
  </div>
);

// Large banner that slides through the sub-categories of this category.
const Banner = ({ slides, startId }: { slides: SubItem[]; startId: string }) => {
  const startIndex = Math.max(
    0,
    slides.findIndex((s) => s.id === startId),
  );
  const [index, setIndex] = useState(startIndex);
  const slide = slides[index] ?? slides[0];
  if (slide === undefined) {
    return null;
  }
  const go = (step: number) => {
    setIndex((index + step + slides.length) % slides.length);
  };

  return (
    <div className="relative h-full overflow-hidden rounded-3xl border border-orange-100 bg-orange-50 sm:min-h-72">
      <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-orange-100/60 sm:block" />
      <div className="relative flex h-full flex-col-reverse items-stretch sm:flex-row sm:items-center">
        <div className="space-y-3 p-5 pb-10 sm:w-1/2 sm:space-y-4 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1 text-sm font-bold text-white">
            <ShieldCheck size={14} /> 100% Verified
          </span>
          <h2 className="text-xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            {slide.name}
          </h2>
          {slide.description !== null && slide.description !== "" && (
            <p className="line-clamp-3 text-sm text-slate-600">
              {slide.description}
            </p>
          )}
        </div>
        <div className="flex h-44 items-center justify-center p-3 sm:h-full sm:w-1/2 sm:p-4">
          {slide.image === null ? (
            <PackageSearch className="h-20 w-20 text-orange-200 sm:h-24 sm:w-24" />
          ) : (
            <img
              src={slide.image}
              alt={slide.name}
              className="h-full w-full rounded-2xl object-cover sm:h-auto sm:max-h-64"
            />
          )}
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => {
              go(-1);
            }}
            className="absolute left-2 top-20 flex h-9 w-9 sm:left-3 sm:top-1/2 sm:h-10 sm:w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md hover:bg-slate-50"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => {
              go(1);
            }}
            className="absolute right-2 top-20 flex h-9 w-9 sm:right-3 sm:top-1/2 sm:h-10 sm:w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md hover:bg-slate-50"
          >
            <ChevronRight size={18} />
          </button>
          <div className="absolute inset-x-6 bottom-3 flex gap-2">
            {slides.map((s, i) => (
              <span
                key={s.id}
                className={`h-1 flex-1 rounded-full ${i === index ? "bg-[#ff8c00]" : "bg-white/80"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const PromiseCard = () => (
  <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
    <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-800">
      <ShieldCheck size={16} className="text-[#ff8c00]" /> Our promise
    </p>
    <ul className="mt-3 space-y-2">
      {[
        "Verified Professionals",
        "Hassle Free Booking",
        "Transparent Pricing",
      ].map((text) => (
        <li
          key={text}
          className="flex items-center gap-2 text-sm font-medium text-slate-700"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
          {text}
        </li>
      ))}
    </ul>
  </div>
);

function ServiceDetailsPage() {
  const { session } = Route.useRouteContext();
  const cart = useCart(session);

  const [selectedPackage, setSelectedPackage] =
    useState<PackageDetailsData | null>(null);
  const [bookingPackageId, setBookingPackageId] = useState<string | null>(null);

  const { id, slug } = Route.useSearch();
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

  // The other sub-categories of the same category, to switch between.
  const { data: siblingsData } = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: {
        page: 1,
        pageSize: 50,
        category: { id: subCategory?.categoryId ?? "" },
      },
      enabled: subCategory !== undefined,
    }),
  );
  const { categories } = useActiveCategories();

  const { data: bannersData } = useQuery(
    rpc.banners.forSubCategory.queryOptions({
      input: { subCategoryId: subCategory?.id ?? "" },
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

  // Banners the admin added win; without any, slide through the sub-categories.
  const bannerSlides: SubItem[] = (bannersData ?? []).map((b) => ({
    id: b.id,
    name: b.title,
    description: b.subtitle,
    image: b.image,
  }));

  const category = categories.find((c) => c.id === subCategory.categoryId);
  const siblings: SubItem[] = (siblingsData?.items ?? []).filter(
    (s) => s.isActive,
  );
  const tabs = siblings.length > 0 ? siblings : [subCategory];

  let packagesContent: React.ReactNode;

  if (packagesLoading) {
    packagesContent = (
      <div className="flex items-center justify-center gap-2 py-10 text-slate-400 text-sm">
        <Loader2 size={18} className="animate-spin" /> Loading packages...
      </div>
    );
  } else if (activePackages.length === 0) {
    packagesContent = (
      <p className="py-10 text-center text-sm text-slate-400">
        No packages available for this service yet.
      </p>
    );
  } else {
    packagesContent = (
      <div className="space-y-4">
        {activePackages.map((pkg) => {
          const quantity = cart.getQuantity(pkg.id);
          const price = Number(pkg.discountPrice ?? pkg.basePrice);
          const hasDiscount = pkg.discountPrice !== null;

          return (
            <div
              key={pkg.id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:gap-4 sm:p-5"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <h3 className="text-lg font-bold leading-snug text-slate-900">
                  {pkg.name}
                </h3>
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock size={12} /> {pkg.durationMinutes} mins
                </p>
                <p className="text-sm font-medium text-slate-500">
                  Starts at{" "}
                  <span className="text-xl font-extrabold text-slate-900">
                    ₹{price}
                  </span>
                  {hasDiscount && (
                    <span className="ml-2 text-sm text-slate-400 line-through">
                      ₹{pkg.basePrice}
                    </span>
                  )}
                </p>
                {pkg.description !== null && pkg.description !== "" && (
                  <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {pkg.description}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPackage(pkg);
                  }}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#e67300] hover:underline"
                >
                  View Details <ChevronRight size={14} />
                </button>
              </div>

              <div className="flex shrink-0 flex-row items-center gap-3 sm:w-32 sm:flex-col sm:gap-2">
                <div className="flex h-20 w-20 shrink-0 sm:h-28 sm:w-28 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                  {pkg.image === null ? (
                    <PackageSearch className="h-8 w-8 text-slate-300" />
                  ) : (
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-2 sm:w-full sm:flex-none">
                {quantity > 0 ? (
                  <div className="flex w-full items-center justify-between rounded-lg border border-[#ff8c00]/40 bg-orange-50 px-3 py-1.5 text-sm font-bold text-[#e67300]">
                    <button
                      type="button"
                      aria-label="Decrease"
                      onClick={() => {
                        cart.setQuantity(pkg, quantity - 1);
                      }}
                      className="rounded px-2 hover:bg-orange-100"
                    >
                      -
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase"
                      onClick={() => {
                        cart.setQuantity(pkg, quantity + 1);
                      }}
                      className="rounded px-2 hover:bg-orange-100"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      cart.setQuantity(pkg, 1);
                    }}
                    className="flex w-full items-center justify-center gap-1 rounded-lg border border-[#ff8c00]/50 bg-white px-3 py-1.5 text-sm font-bold text-[#e67300] hover:bg-orange-50"
                  >
                    <Plus size={14} /> ADD
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setBookingPackageId(pkg.id);
                  }}
                  className="w-full rounded-lg bg-[#ff8c00] px-3 py-1.5 text-sm font-bold text-white shadow-sm hover:bg-orange-600"
                >
                  Book Now
                </button>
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
      <div className="min-h-screen bg-slate-50/50 font-sans text-slate-900 antialiased">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-5 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
          {/* ---- Title, service tiles and banner ---- */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <nav className="mb-1 flex items-center gap-1 text-xs text-slate-400">
                    <Link to="/" className="hover:text-[#ff8c00]">
                      Home
                    </Link>
                    <ChevronRight size={12} />
                    <Link
                      to="/"
                      hash="our-services"
                      className="hover:text-[#ff8c00]"
                    >
                      Services
                    </Link>
                  </nav>
                  <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
                    {category?.name ?? subCategory.name}
                  </h1>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5">
                <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Select a service
                </p>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {tabs.map((tab) => {
                    const active = tab.id === subCategory.id;
                    return (
                      <Link
                        key={tab.id}
                        to="/service"
                        search={{ city: "default", id: tab.id }}
                        className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center text-sm font-semibold transition ${
                          active
                            ? "border-[#ff8c00]/60 bg-orange-50 text-slate-900"
                            : "border-transparent text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <SubThumb sub={tab} className="h-14 w-14 rounded-xl sm:h-20 sm:w-20" />
                        <span>{tab.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <Banner
              key={subCategory.id}
              slides={bannerSlides.length > 0 ? bannerSlides : tabs}
              startId={bannerSlides.length > 0 ? "" : subCategory.id}
            />
          </div>

          {/* ---- Task list, packages and cart ---- */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,6fr)_minmax(0,3fr)]">
            <div className="hidden h-fit space-y-4 lg:sticky lg:top-24 lg:block">
              <div className="rounded-3xl border border-slate-200 bg-white p-4">
                <p className="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Select task
                </p>
                <div className="space-y-1">
                  {tabs.map((tab) => {
                    const active = tab.id === subCategory.id;
                    return (
                      <Link
                        key={tab.id}
                        to="/service"
                        search={{ city: "default", id: tab.id }}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                          active
                            ? "border-l-4 border-[#ff8c00] bg-orange-50 text-[#e67300]"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <SubThumb sub={tab} className="h-9 w-9 rounded-full" />
                        <span className="min-w-0 flex-1 truncate">
                          {tab.name}
                        </span>
                        {active && <ChevronRight size={16} />}
                      </Link>
                    );
                  })}
                </div>
              </div>
              <PromiseCard />
            </div>

            <div className="min-w-0 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-3">
                  <SubThumb
                    sub={subCategory}
                    className="h-9 w-9 rounded-full"
                  />
                  <h2 className="text-2xl font-extrabold tracking-tight">
                    {subCategory.name}
                  </h2>
                </div>
                <span className="text-xs font-semibold text-slate-400">
                  {activePackages.length}{" "}
                  {activePackages.length === 1 ? "Package" : "Packages"}
                </span>
              </div>
              {packagesContent}
            </div>

            <div className="h-fit space-y-4 lg:sticky lg:top-24">
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <p className="flex items-center gap-2 text-lg font-bold">
                  <ShoppingBag size={18} className="text-[#ff8c00]" /> Your Cart
                </p>
                <div className="mt-4 border-t border-slate-100 pt-4">
                  {cart.totalCount === 0 ? (
                    <div className="flex flex-col items-center py-6 text-center">
                      <div className="rounded-full bg-orange-50 p-4 text-[#ff8c00]">
                        <ShoppingBag size={24} />
                      </div>
                      <p className="mt-3 text-sm font-bold">
                        No Services Selected
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Pick a package to add it to your cart.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {cart.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex justify-between gap-3 text-sm"
                        >
                          <span className="min-w-0 truncate text-slate-700">
                            {item.packageName} × {item.quantity}
                          </span>
                          <span className="font-semibold">
                            ₹
                            {Number(item.discountPrice ?? item.basePrice) *
                              item.quantity}
                          </span>
                        </li>
                      ))}
                      <li className="flex justify-between border-t border-slate-100 pt-2 font-extrabold">
                        <span>Total</span>
                        <span>₹{cart.totalAmount}</span>
                      </li>
                    </ul>
                  )}
                </div>
                <Link
                  to="/cart"
                  aria-disabled={cart.totalCount === 0}
                  className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                    cart.totalCount === 0
                      ? "pointer-events-none bg-slate-100 text-slate-400"
                      : "bg-[#ff8c00] text-white hover:bg-orange-600"
                  }`}
                >
                  Proceed To Checkout <ArrowRight size={16} />
                </Link>
              </div>
              <PromiseCard />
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
            onBook={() => {
              const packageId = selectedPackage.id;
              setSelectedPackage(null);
              setBookingPackageId(packageId);
            }}
          />
        )}
      </ModalWrapper>

      <ModalWrapper
        isOpen={bookingPackageId !== null}
        onClose={() => {
          setBookingPackageId(null);
        }}
      >
        {bookingPackageId !== null && (
          <ServiceRequest
            subCategoryId={subCategory.id}
            subCategoryName={subCategory.name}
            initialPackageId={bookingPackageId}
            onBack={() => {
              setBookingPackageId(null);
            }}
          />
        )}
      </ModalWrapper>
    </>
  );
}
