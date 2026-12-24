import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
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
  XCircle,
} from "lucide-react";
import { useState } from "react";
import ModalWrapper from "@/components/user/Modal";
import AllSubCategories from "@/components/user/all-sub-categories";
import PackageDetailsModal from "@/components/user/package-details-modal";
import type { PackageDetailsData } from "@/components/user/package-details-modal";
import { authClient } from "@shared/lib/auth-client";
import { useCart } from "@/hooks/use-cart";
import type { CartAddon } from "@/hooks/use-cart";
import { useActiveCategories } from "@/components/user/home-service-page";
import { useActivePostalCode } from "@/hooks/use-active-postal-code";

export const Route = createFileRoute("/_user/service")({
  validateSearch: (search): { city: string; id?: string; slug?: string } => ({
    city: typeof search.city === "string" ? search.city : "rudrapur",
    id: typeof search.id === "string" ? search.id : undefined,
    slug: typeof search.slug === "string" ? search.slug : undefined,
  }),
  // Old links and bookmarks still say city=default: send them to rudrapur.
  beforeLoad: ({ search }) => {
    if (search.city !== "rudrapur") {
      // oxlint-disable-next-line typescript/only-throw-error
      throw redirect({
        to: "/service",
        search: { ...search, city: "rudrapur" },
        replace: true,
      });
    }
  },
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

const INCLUDED = [
  "Verified, background-checked professional sent by our team",
  "Everything listed in the package you pick",
  "Price shown is final, GST already included",
  "Rework support if the job is not done right",
];

const NOT_INCLUDED = [
  "Spare parts or materials, unless the package says so",
  "Work outside the service you booked",
  "Extra visits or repeat jobs not covered by the package",
  "Anything unsafe or illegal to carry out",
];

const STEPS = [
  {
    title: "Pre-Service Inspection",
    body: "Our professional arrives on schedule, checks the job and explains the work before starting.",
  },
  {
    title: "Standardized Execution",
    body: "The work is done with the right tools and safety practices, as per the package you booked.",
  },
  {
    title: "Review & Handover",
    body: "The area is cleaned up, the work is checked with you, and you pay after the service.",
  },
];

const Transparency = () => (
  <section className="space-y-6">
    <div>
      <p className="text-xs font-bold uppercase tracking-widest text-[#e67300]">
        Complete transparency
      </p>
      <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
        What&apos;s Included &amp; What&apos;s Not Included
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Clear service scope, so there are no surprises or hidden charges.
      </p>
    </div>

    <div className="grid gap-5 md:grid-cols-2">
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-sm">
        <div className="h-1.5 bg-emerald-500" />
        <div className="space-y-4 p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={22} />
            </span>
            <div>
              <h3 className="text-lg font-bold">What&apos;s Included</h3>
              <p className="text-xs font-semibold text-emerald-700">
                With every booking
              </p>
            </div>
          </div>
          <ul className="space-y-3">
            {INCLUDED.map((text) => (
              <li key={text} className="flex gap-3 text-sm text-slate-600">
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-emerald-500"
                />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-rose-200 bg-white shadow-sm">
        <div className="h-1.5 bg-linear-to-r from-rose-500 to-orange-400" />
        <div className="space-y-4 p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <XCircle size={22} />
            </span>
            <div>
              <h3 className="text-lg font-bold">Not Included</h3>
              <p className="text-xs font-semibold text-rose-600">
                Can be asked for as an add-on or handled separately
              </p>
            </div>
          </div>
          <ul className="space-y-3">
            {NOT_INCLUDED.map((text) => (
              <li key={text} className="flex gap-3 text-sm text-slate-600">
                <XCircle size={18} className="mt-0.5 shrink-0 text-rose-400" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </section>
);

const HowItWorks = () => (
  <section className="space-y-6 border-t border-slate-200 pt-8">
    <div className="text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-[#e67300]">
        Precision execution
      </p>
      <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
        How Our Experts Work
      </h2>
    </div>
    <div className="grid gap-4 md:grid-cols-3">
      {STEPS.map((step, i) => (
        <div
          key={step.title}
          className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
        >
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff8c00] text-lg font-extrabold text-white">
            {i + 1}
          </span>
          <h3 className="mt-4 font-bold">{step.title}</h3>
          <p className="mt-2 text-sm text-slate-500">{step.body}</p>
        </div>
      ))}
    </div>
  </section>
);

function ServiceDetailsPage() {
  const { data: sessionData } = authClient.useSession();
  const session =
    sessionData?.user.role === "customer" ? sessionData : null;
  const cart = useCart(session);

  const [selectedPackage, setSelectedPackage] =
    useState<PackageDetailsData | null>(null);
  const navigate = useNavigate();

  // Add-ons picked in the details modal for a package that is not in the cart
  // yet; they go in with it when it is added.
  const [pendingAddons, setPendingAddons] = useState<
    Record<string, CartAddon[]>
  >({});

  const addonsFor = (packageId: string): CartAddon[] =>
    cart.items.find((item) => item.packageId === packageId)?.addons ??
    pendingAddons[packageId] ??
    [];

  const toggleAddon = (packageId: string, addon: CartAddon) => {
    const current = addonsFor(packageId);
    const next = current.some((a) => a.addonId === addon.addonId)
      ? current.filter((a) => a.addonId !== addon.addonId)
      : [...current, addon];
    if (cart.getQuantity(packageId) > 0) {
      cart.setAddons(packageId, next);
    } else {
      setPendingAddons({ ...pendingAddons, [packageId]: next });
    }
  };

  // Put a package in the cart with the add-ons picked so far.
  const addToCart = (pkg: PackageDetailsData) => {
    cart.setQuantity(pkg, 1, addonsFor(pkg.id));
  };

  // Book Now: make sure the package is in the cart, then go to the cart to
  // check out.
  const bookNow = (pkg: PackageDetailsData) => {
    if (cart.getQuantity(pkg.id) === 0) {
      addToCart(pkg);
    }
    void navigate({ to: "/cart" });
  };

  const postalCode = useActivePostalCode();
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
        ...(postalCode === undefined ? {} : { postalCode }),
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
        ...(postalCode === undefined ? {} : { postalCode }),
      },
      enabled: subCategory !== undefined,
    }),
  );
  const { categories } = useActiveCategories();

  const { data: bannersData } = useQuery(
    rpc.banners.forSubCategory.queryOptions({
      input: {
        subCategoryId: subCategory?.id ?? "",
        ...(postalCode === undefined ? {} : { postalCode }),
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
                    <span
                      aria-live="polite"
                      className="min-w-6 text-center text-sm font-extrabold tabular-nums text-slate-900"
                    >
                      {quantity}
                    </span>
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
                      addToCart(pkg);
                    }}
                    className="flex w-full items-center justify-center gap-1 rounded-lg border border-[#ff8c00]/50 bg-white px-3 py-1.5 text-sm font-bold text-[#e67300] hover:bg-orange-50"
                  >
                    <Plus size={14} /> ADD
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    bookNow(pkg);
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
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-3">
                  {tabs.map((tab) => {
                    const active = tab.id === subCategory.id;
                    return (
                      <Link
                        key={tab.id}
                        to="/service"
                        search={{ city: "rudrapur", id: tab.id }}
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

          {/* ---- Packages and cart ---- */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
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
                {/* <span className="text-xs font-semibold text-slate-400">
                  {activePackages.length}{" "}
                  {activePackages.length === 1 ? "Package" : "Packages"}
                </span> */}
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

          <Transparency />
          <HowItWorks />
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
            imageSrc={selectedPackage.image ?? subCategory.image}
            categoryName={category?.name}
            subCategoryName={subCategory.name}
            quantity={cart.getQuantity(selectedPackage.id)}
            selectedAddonIds={addonsFor(selectedPackage.id).map(
              (a) => a.addonId,
            )}
            onToggleAddon={(addon) => {
              toggleAddon(selectedPackage.id, addon);
            }}
            onAdd={() => {
              if (cart.getQuantity(selectedPackage.id) === 0) {
                addToCart(selectedPackage);
              } else {
                cart.setQuantity(
                  selectedPackage,
                  cart.getQuantity(selectedPackage.id) + 1,
                );
              }
            }}
            onDecrease={() => {
              cart.setQuantity(
                selectedPackage,
                cart.getQuantity(selectedPackage.id) - 1,
              );
            }}
            onBook={() => {
              bookNow(selectedPackage);
            }}
          />
        )}
      </ModalWrapper>
    </>
  );
}
