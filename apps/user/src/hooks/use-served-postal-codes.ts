import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";

/**
 * Which of these addresses can be booked? The server answers with the rule a booking is
 * checked with (an active franchise covers the postal code), so a warning here and a refusal
 * at booking time never disagree. Until the answer is in, every address counts as served,
 * so no warning flashes while loading.
 */
export function useServedPostalCodes(addresses: { postalCode: string }[]) {
  const postalCodes = [
    ...new Set(addresses.map((a) => a.postalCode.trim()).filter((code) => code !== "")),
  ].sort();

  const query = useQuery({
    ...rpc.franchises.servedPostalCodes.queryOptions({ input: { postalCodes } }),
    enabled: postalCodes.length > 0,
    staleTime: 60_000,
  });

  const served = new Set(query.data?.served ?? []);
  return {
    isServed: (address: { postalCode: string }) =>
      !query.isSuccess || served.has(address.postalCode.trim()),
  };
}
