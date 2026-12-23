// Partner side (packages/rpc-contract/src/partner-profiles.ts, partner-services.ts, bookings.ts "Partner").
// Mirrors what apps/partner (web) calls.
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';

import { allRows, PAGE_SIZE, paged, queryClient, rpc } from '@/lib/shared/rpc';
import type { RPCClientOutputs } from '@/lib/shared/rpc-types';

type Out = RPCClientOutputs;
export type PartnerProfile = Out['partners']['profile']['getMy'];
export type Assignment = Out['bookings']['getMyAssignments']['items'][number];
export type PartnerJob = Out['bookings']['getPartnerBookingById'];
export type PartnerDocument = Out['partners']['profile']['listDocuments'][number];
export type BankAccount = Out['partners']['profile']['listBankAccounts'][number];
export type AvailabilitySlot = Out['partners']['profile']['listAvailability'][number];
export type PartnerService = Out['partners']['services']['list']['items'][number];
export type KycStatus = Out['partners']['profile']['getKycStatus']['status'];
export type DocumentType = PartnerDocument['documentType'];
export type StartOtpStatus = Out['bookings']['getStartOtpStatus'];
export type DayOfWeek = AvailabilitySlot['dayOfWeek'];

const P = rpc.partners.profile;
const invalidate = (queryKey: readonly unknown[]) => () => void queryClient.invalidateQueries({ queryKey });

// ---- Profile ----
export const useMyPartner = () => useQuery(P.getMy.queryOptions());
export const useUpdatePartner = () => useMutation(P.updateProfile.mutationOptions({ onSuccess: invalidate(P.getMy.key()) }));
export const useToggleOnline = () => useMutation(P.toggleOnlineStatus.mutationOptions({ onSuccess: invalidate(P.getMy.key()) }));

// ---- Jobs ----
const scheduled = (a: Assignment) => new Date(a.booking.scheduledAt).getTime();

/**
 * Jobs in hand: offers to answer (on top), then accepted jobs, soonest visit first.
 * Polled every 30s so new offers show up; push notifications would replace the poll.
 * ponytail: loads whole (up to 100, the server's page limit); a partner never holds that many open jobs.
 */
export const useAssignments = () =>
  useQuery({
    ...rpc.bookings.getMyAssignments.queryOptions({ input: { page: 1, pageSize: 100, scope: 'active' } }),
    select: (d) => ({
      ...d,
      items: [...d.items].sort((a, b) => Number(b.status === 'assigned') - Number(a.status === 'assigned') || scheduled(a) - scheduled(b)),
    }),
    refetchInterval: 30_000,
  });

/** Finished and declined jobs, latest visit first, loaded page by page as the partner scrolls. */
export const usePastAssignments = (enabled = true) =>
  useInfiniteQuery(
    rpc.bookings.getMyAssignments.infiniteOptions({
      input: (page: number) => ({ page, pageSize: PAGE_SIZE, scope: 'past' as const }),
      ...paged,
      select: allRows,
      enabled,
    }),
  );
export const usePartnerJob = (id: string) => useQuery(rpc.bookings.getPartnerBookingById.queryOptions({ input: { id } }));
const refreshJobs = invalidate(rpc.bookings.key());
export const useRespond = () => useMutation(rpc.bookings.respondToAssignment.mutationOptions({ onSuccess: refreshJobs }));
export const useUpdateJobStatus = () => useMutation(rpc.bookings.updateStatus.mutationOptions({ onSuccess: refreshJobs }));
export const useUploadJobImage = () => useMutation(rpc.bookings.updateImage.mutationOptions({ onSuccess: refreshJobs }));
/**
 * The job start code, as the partner's screen needs it: whether one is asked for, whether it was sent, tries and
 * resends left. Never the code itself: the customer tells it.
 */
export const useStartOtpStatus = (bookingId: string, enabled: boolean) => useQuery({ ...rpc.bookings.getStartOtpStatus.queryOptions({ input: { id: bookingId } }), enabled });
export const useResendStartOtp = () =>
  useMutation(
    rpc.bookings.resendStartOtp.mutationOptions({
      // The answer is the new status: put it straight in place of the old one.
      onSuccess: (status, vars) => queryClient.setQueryData(rpc.bookings.getStartOtpStatus.queryKey({ input: { id: vars.bookingId } }), status),
    }),
  );
/** Before photos + problem description to the admin; the server won't start the job without it. */
export const useSubmitReport = () => useMutation(rpc.bookings.submitReport.mutationOptions({ onSuccess: refreshJobs }));
/** Server limit on before photos (bookings service: MAX_BEFORE_PHOTOS). */
export const MAX_BEFORE_PHOTOS = 10;

// ---- Wallet ----
const W = rpc.partnerWallet;
const pageInput = (page: number) => ({ page, pageSize: PAGE_SIZE });
export const usePartnerWallet = () => useQuery(W.summary.queryOptions());
// Newest first, loaded page by page as the partner scrolls.
export const useEarnings = () => useInfiniteQuery(W.earnings.infiniteOptions({ input: pageInput, ...paged, select: allRows }));
export const usePayouts = () => useInfiniteQuery(W.payouts.infiniteOptions({ input: pageInput, ...paged, select: allRows }));
export const useWithdraw = () => useMutation(W.withdraw.mutationOptions({ onSuccess: invalidate(W.key()) }));

/** The one step a partner takes next on an accepted job (server: allowedTransitions). */
export const NEXT_STEP = {
  accepted: { status: 'partner_arrived', label: 'I’ve arrived' },
  partner_arrived: { status: 'in_progress', label: 'Start the job' },
  in_progress: { status: 'completed', label: 'Mark job done' },
} as const;

// ---- KYC ----
export const DOCUMENT_LABEL: Record<DocumentType, string> = { aadhaar: 'Aadhaar', pan: 'PAN', passport: 'Passport', driving_license: 'Driving licence' };
export const KYC_LABEL: Record<KycStatus, string> = { not_submitted: 'Not submitted', pending: 'Under review', verified: 'Verified', rejected: 'Rejected' };
export const useDocuments = () => useQuery(P.listDocuments.queryOptions());
export const useKycStatus = () => useQuery(P.getKycStatus.queryOptions());
const refreshKyc = () => {
  invalidate(P.listDocuments.key())();
  invalidate(P.getKycStatus.key())();
};
export const useAddDocument = () => useMutation(P.addDocument.mutationOptions({ onSuccess: refreshKyc }));
export const useDeleteDocument = () => useMutation(P.deleteDocument.mutationOptions({ onSuccess: refreshKyc }));

// ---- Bank ----
export const useBankAccounts = () => useQuery(P.listBankAccounts.queryOptions());
const refreshBank = invalidate(P.listBankAccounts.key());
const bankKey = P.listBankAccounts.queryKey();

/** Shows a change in the bank list right away; if the server says no, the list goes back as it was. */
const optimisticBank = async (change: (list: BankAccount[]) => BankAccount[]) => {
  await queryClient.cancelQueries({ queryKey: bankKey });
  const before = queryClient.getQueryData<BankAccount[]>(bankKey);
  queryClient.setQueryData<BankAccount[]>(bankKey, (list) => (list ? change(list) : list));
  return { before };
};
const undoBank = (_error: unknown, _vars: unknown, ctx?: { before?: BankAccount[] }) => {
  if (ctx?.before) queryClient.setQueryData(bankKey, ctx.before);
};

export const useAddBank = () =>
  useMutation(
    P.addBankAccount.mutationOptions({
      // A stand-in row until the server's own arrives with the refresh (its id and dates replace these).
      onMutate: (vars) =>
        optimisticBank((list) => [
          ...(vars.isPrimary ? list.map((b) => ({ ...b, isPrimary: false })) : list),
          {
            id: `adding-${vars.ifscCode}-${vars.accountNumber}`,
            partnerId: list[0]?.partnerId ?? '',
            accountHolderName: vars.accountHolderName,
            accountNumber: vars.accountNumber,
            ifscCode: vars.ifscCode,
            bankName: vars.bankName,
            isPrimary: !!vars.isPrimary,
            verified: false,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ]),
      onError: undoBank,
      onSettled: refreshBank,
    }),
  );
export const useRemoveBank = () =>
  useMutation(
    P.removeBankAccount.mutationOptions({
      onMutate: (vars) => optimisticBank((list) => list.filter((b) => b.id !== vars.id)),
      onError: undoBank,
      onSettled: refreshBank,
    }),
  );
export const useSetPrimaryBank = () =>
  useMutation(
    P.setPrimaryBankAccount.mutationOptions({
      onMutate: (vars) => optimisticBank((list) => list.map((b) => ({ ...b, isPrimary: b.id === vars.id }))),
      onError: undoBank,
      onSettled: refreshBank,
    }),
  );

// ---- Availability ----
export const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
export const useAvailability = () => useQuery(P.listAvailability.queryOptions());
export const useSaveAvailability = () => useMutation(P.bulkUpsertAvailability.mutationOptions({ onSuccess: invalidate(P.listAvailability.key()) }));

// ---- Service area ----
export const RADII = [5, 10, 15, 20, 25];
export const usePartnerLocation = () => useQuery(P.getLocation.queryOptions());
export const useSaveLocation = () => useMutation(P.updateLocation.mutationOptions({ onSuccess: invalidate(P.getLocation.key()) }));

// ---- Services offered ----
const S = rpc.partners.services;
export const useMyServices = () => useQuery(S.list.queryOptions({ input: { page: 1, pageSize: 100 } }));
const refreshServices = invalidate(S.key());
const servicesKey = S.list.queryKey({ input: { page: 1, pageSize: 100 } });
type ServiceList = Out['partners']['services']['list'];

/** Shows a change in the list right away; if the server says no, the list goes back as it was. */
const optimistic = (change: (list: ServiceList) => ServiceList) => async () => {
  await queryClient.cancelQueries({ queryKey: servicesKey });
  const before = queryClient.getQueryData<ServiceList>(servicesKey);
  queryClient.setQueryData<ServiceList>(servicesKey, (list) => (list ? change(list) : list));
  return { before };
};
const undo = (_error: unknown, _vars: unknown, ctx?: { before?: ServiceList }) => {
  if (ctx?.before) queryClient.setQueryData(servicesKey, ctx.before);
};

export const useAddService = () =>
  useMutation(
    S.add.mutationOptions({
      // A stand-in row until the server's own arrives with the refresh (its id and dates replace these).
      onMutate: (vars) =>
        optimistic((list) => ({
          ...list,
          items: [
            ...list.items,
            { id: `adding-${vars.packageId}`, partnerId: list.items[0]?.partnerId ?? '', packageId: vars.packageId, customPrice: vars.customPrice == null ? null : String(vars.customPrice), isActive: true, createdAt: new Date(), updatedAt: new Date(), packageName: '', price: '0', available: true },
          ],
        }))(),
      onError: undo,
      onSettled: refreshServices,
    }),
  );
export const useToggleService = () =>
  useMutation(
    S.toggleActive.mutationOptions({
      onMutate: (vars) => optimistic((list) => ({ ...list, items: list.items.map((i) => (i.id === vars.id ? { ...i, isActive: vars.isActive } : i)) }))(),
      onError: undo,
      onSettled: refreshServices,
    }),
  );
export const useRemoveService = () =>
  useMutation(
    S.remove.mutationOptions({
      onMutate: (vars) => optimistic((list) => ({ ...list, items: list.items.filter((i) => i.id !== vars.id) }))(),
      onError: undo,
      onSettled: refreshServices,
    }),
  );

// ---- Reviews ----
export const usePartnerReviews = (partnerId: string | undefined) =>
  useQuery({ ...rpc.reviews.listForPartner.queryOptions({ input: { partnerId: partnerId ?? '', page: 1, pageSize: 50 } }), enabled: !!partnerId });
