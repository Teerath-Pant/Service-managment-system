import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { useDisplayLocation } from "@/lib/location-store";

/**
 * Active postal code used to scope franchise catalog, banners, and prices.
 * Temporary navbar selection (GPS or pincode) takes priority when set;
 * otherwise falls back to the signed-in customer's default saved address.
 */
export function useActivePostalCode(): string | undefined {
  const displayLocation = useDisplayLocation();
  const { data: sessionData } = authClient.useSession();
  const isCustomer = sessionData?.user.role === "customer";

  const { data: addressesData } = useQuery({
    ...rpc.addresses.list.queryOptions({ input: { page: 1, pageSize: 50 } }),
    enabled: isCustomer,
  });

  if (displayLocation !== null) {
    return displayLocation.postalCode;
  }

  const addresses = addressesData?.items ?? [];
  const current = addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
  return current?.postalCode;
}
