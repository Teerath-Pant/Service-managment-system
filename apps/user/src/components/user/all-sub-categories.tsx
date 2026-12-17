import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Loader2, PackageSearch } from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import { useActiveCategories } from "@/components/user/home-service-page";

/**
 * Every active sub-category, grouped under its category. Shown on /service
 * when no sub-category is picked (e.g. from an offer's "Book now").
 */
export default function AllSubCategories() {
  const {
    categories,
    isLoading: categoriesLoading,
    postalCode,
  } = useActiveCategories();

  const { data, isLoading: subCategoriesLoading } = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: {
        page: 1,
        pageSize: 100,
        ...(postalCode === undefined ? {} : { postalCode }),
      },
    }),
  );

  // Backend doesn't filter isActive itself — do it here
  const subCategories = (data?.items ?? []).filter((sub) => sub.isActive);

  const groups = categories
    .map((category) => ({
      category,
      subs: subCategories.filter((sub) => sub.categoryId === category.id),
    }))
    .filter((group) => group.subs.length > 0);

  let content: React.ReactNode;

  if (categoriesLoading || subCategoriesLoading) {
    content = (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-400">
        <Loader2 size={18} className="animate-spin" /> Loading services...
      </div>
    );
  } else if (groups.length === 0) {
    content = (
      <p className="py-16 text-center text-sm text-slate-400">
        No services available right now.
      </p>
    );
  } else {
    content = (
      <div className="space-y-12">
        {groups.map(({ category, subs }) => (
          <section key={category.id}>
            <div className="mb-5 flex items-center gap-3">
              {category.icon !== null && (
                <span className="text-2xl" aria-hidden="true">
                  {category.icon}
                </span>
              )}
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {category.name}
              </h2>
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-[#e67300] ring-1 ring-orange-200/70">
                {subs.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {subs.map((sub) => (
                <Link
                  key={sub.id}
                  to="/service"
                  search={{ city: "rudrapur", id: sub.id }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
                >
                  <div className="flex aspect-4/3 items-center justify-center overflow-hidden bg-slate-50">
                    {sub.image === null ? (
                      <PackageSearch className="h-8 w-8 text-slate-300" />
                    ) : (
                      <img
                        src={sub.image}
                        alt={sub.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 items-start justify-between gap-2 p-3 sm:p-4">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold leading-snug text-slate-900">
                        {sub.name}
                      </h3>
                      {sub.description !== null && sub.description !== "" && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {sub.description}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#ff8c00]" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Our Services
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 sm:text-base">
            Pick a service to see its packages and prices.
          </p>
        </div>
        {content}
      </div>
    </div>
  );
}
