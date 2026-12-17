import { useQuery } from '@tanstack/react-query';
import { rpc } from '@shared/lib/rpc';
import {
  useSeeAllNavigate
} from '@/components/user/categoryTemplates/shared';
import type {HomeFeaturedCategory} from '@/components/user/categoryTemplates/shared';
import { useActivePostalCode } from '@/hooks/use-active-postal-code';
// Har category apna khud ka navigate hook use karta hai, isliye ise
// alag component me nikala hai (hooks ko .map() ke andar directly
// call nahi kar sakte)
function FooterServiceItem({ category }: { category: HomeFeaturedCategory }) {
  const goToService = useSeeAllNavigate(category);

  if (category.packages.length === 0) {
    return null; 
  }

  return (
    <li>
      <button
        type="button"
        onClick={goToService}
        className="text-base text-gray-400 hover:text-white text-left"
      >
        {category.name}
      </button>
    </li>
  );
}

export function FooterServices() {
  const postalCode = useActivePostalCode();
  const homeFeaturedQuery = rpc.services.categories.homeFeatured.queryOptions({
    input: postalCode === undefined ? undefined : { postalCode },
  });
  const { data, isLoading, isError } = useQuery(homeFeaturedQuery);

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase">
        Services
      </h3>

      <ul className="mt-4 space-y-4">
        {isLoading && (
          <>
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i}>
                <div className="h-4 w-24 rounded bg-gray-700 animate-pulse" />
              </li>
            ))}
          </>
        )}

        {isError && (
          <li className="text-base text-gray-500">
            Unable to load services
          </li>
        )}

        {!isLoading && !isError && data?.length === 0 && (
          <li className="text-base text-gray-500">
            No services available
          </li>
        )}

        {!isLoading &&
          !isError &&
          data?.map((category: HomeFeaturedCategory) => (
            <FooterServiceItem key={category.id} category={category} />
          ))}
      </ul>
    </div>
  );
}