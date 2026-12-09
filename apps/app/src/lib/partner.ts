// Partner side (packages/rpc-contract/src/partner-profiles.ts, partner-services.ts, bookings.ts "Partner").
// Mirrors what apps/partner (web) calls.
import { useMutation, useQuery } from '@tanstack/react-query';

import { queryClient, rpc } from '@/lib/rpc';
import type { RPCClientOutputs } from '@/lib/rpc-types';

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
export type DayOfWeek = AvailabilitySlot['dayOfWeek'];

const P = rpc.partners.profile;
const invalidate = (queryKey: readonly unknown[]) => () => void queryClient.invalidateQueries({ queryKey });

// ---- Profile ----
export const useMyPartner = () => useQuery(P.getMy.queryOptions());
export const useUpdatePartner = () => useMutation(P.updateProfile.mutationOptions({ onSuccess: invalidate(P.getMy.key()) }));
export const useToggleOnline = () => useMutation(P.toggleOnlineStatus.mutationOptions({ onSuccess: invalidate(P.getMy.key()) }));

// ---- Jobs ----
// ponytail: first 100 assignments, polled every 30s so new jobs show up; push notifications would replace the poll.
export const useAssignments = () =>
  useQuery({ ...rpc.bookings.getMyAssignments.queryOptions({ input: { page: 1, pageSize: 100 } }), refetchInterval: 30_000 });
export const usePartnerJob = (id: string) => useQuery(rpc.bookings.getPartnerBookingById.queryOptions({ input: { id } }));
const refreshJobs = invalidate(rpc.bookings.key());
export const useRespond = () => useMutation(rpc.bookings.respondToAssignment.mutationOptions({ onSuccess: refreshJobs }));
export const useUpdateJobStatus = () => useMutation(rpc.bookings.updateStatus.mutationOptions({ onSuccess: refreshJobs }));
export const useUploadJobImage = () => useMutation(rpc.bookings.updateImage.mutationOptions({ onSuccess: refreshJobs }));
/** Before photos + problem description to the admin; the server won't start the job without it. */
export const useSubmitReport = () => useMutation(rpc.bookings.submitReport.mutationOptions({ onSuccess: refreshJobs }));
/** Server limit on before photos (bookings service: MAX_BEFORE_PHOTOS). */
export const MAX_BEFORE_PHOTOS = 10;

// ---- Wallet ----
const W = rpc.partnerWallet;
const page = { input: { page: 1, pageSize: 50 } };
export const usePartnerWallet = () => useQuery(W.summary.queryOptions());
export const useEarnings = () => useQuery(W.earnings.queryOptions(page));
export const usePayouts = () => useQuery(W.payouts.queryOptions(page));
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
export const useAddBank = () => useMutation(P.addBankAccount.mutationOptions({ onSuccess: refreshBank }));
export const useRemoveBank = () => useMutation(P.removeBankAccount.mutationOptions({ onSuccess: refreshBank }));
export const useSetPrimaryBank = () => useMutation(P.setPrimaryBankAccount.mutationOptions({ onSuccess: refreshBank }));

// ---- Availability ----
export const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
export const useAvailability = () => useQuery(P.listAvailability.queryOptions());
export const useSaveAvailability = () => useMutation(P.bulkUpsertAvailability.mutationOptions({ onSuccess: invalidate(P.listAvailability.key()) }));
export const useSaveDay = () => useMutation(P.upsertAvailability.mutationOptions({ onSuccess: invalidate(P.listAvailability.key()) }));

// ---- Service area ----
export const RADII = [5, 10, 15, 20, 25];
export const usePartnerLocation = () => useQuery(P.getLocation.queryOptions());
export const useSaveLocation = () => useMutation(P.updateLocation.mutationOptions({ onSuccess: invalidate(P.getLocation.key()) }));

// ---- Services offered ----
const S = rpc.partners.services;
export const useMyServices = () => useQuery(S.list.queryOptions({ input: { page: 1, pageSize: 100 } }));
const refreshServices = invalidate(S.key());
export const useAddService = () => useMutation(S.add.mutationOptions({ onSuccess: refreshServices }));
export const useToggleService = () => useMutation(S.toggleActive.mutationOptions({ onSuccess: refreshServices }));
export const useRemoveService = () => useMutation(S.remove.mutationOptions({ onSuccess: refreshServices }));

// ---- Reviews ----
export const usePartnerReviews = (partnerId: string | undefined) =>
  useQuery({ ...rpc.reviews.listForPartner.queryOptions({ input: { partnerId: partnerId ?? '', page: 1, pageSize: 50 } }), enabled: !!partnerId });
