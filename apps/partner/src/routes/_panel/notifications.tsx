import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import Pagination from "@shared/components/pagination";
import { Bell, Check, CheckCheck, Loader2 } from "lucide-react";
import noDataAnim from "@/assets/lottie/no-data.lottie";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";

export const Route = createFileRoute("/_panel/notifications")({
  component: PartnerNotificationsPage,
});

const PAGE_SIZE = 15;

const formatWhen = (d: Date) =>
  d.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function PartnerNotificationsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const listQuery = useQuery(
    rpc.notifications.list.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
      refetchInterval: pollEvery(30_000),
    }),
  );

  const unreadQuery = useQuery(
    rpc.notifications.unreadCount.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.notifications.key(),
    });
  };

  const markReadMutation = useMutation(
    rpc.notifications.markRead.mutationOptions({
      meta: { successMessage: "Notification marked as read" },
      onSuccess: invalidate,
    }),
  );

  const markAllReadMutation = useMutation(
    rpc.notifications.markAllRead.mutationOptions({
      meta: { successMessage: "All notifications marked as read" },
      onSuccess: invalidate,
    }),
  );

  const unreadCount = unreadQuery.data?.count ?? 0;
  const { data, isLoading } = listQuery;

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={Bell}
        title="Notifications"
        description="Job assignments, payout transfers, KYC updates, and support replies for your partner account."
        badge={
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
              unreadCount > 0
                ? "border-orange-200/80 bg-orange-50 text-[#e67300]"
                : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            {unreadCount} unread
          </span>
        }
        actions={
          <button
            type="button"
            disabled={unreadCount === 0 || markAllReadMutation.isPending}
            onClick={() => {
              markAllReadMutation.mutate();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67e00] disabled:opacity-50"
          >
            <CheckCheck className="h-4 w-4" />
            <span>
              {markAllReadMutation.isPending
                ? "Marking…"
                : "Mark all as read"}
            </span>
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-2 py-14 text-slate-400">
            <Loader2 size={20} className="animate-spin text-slate-300" />
            <span className="text-xs font-medium">Loading notifications…</span>
          </div>
        )}

        {!isLoading && data?.items.length === 0 && (
          <div className="p-4">
            <LottieEmptyState
              animationData={noDataAnim}
              title="No notifications yet"
              description="New job requests, payouts, and KYC updates will appear here."
            />
          </div>
        )}

        {!isLoading && data !== undefined && data.items.length > 0 && (
          <div className="divide-y divide-slate-100">
            {data.items.map((n) => (
              <div
                key={n.id}
                className={`flex flex-wrap items-start justify-between gap-4 px-6 py-4 transition-colors ${
                  n.isRead ? "bg-white" : "bg-orange-50/40"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      n.isRead
                        ? "bg-slate-100 text-slate-400"
                        : "bg-orange-100 text-[#ff8c00]"
                    }`}
                  >
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {n.title}
                      </p>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        {n.type.replaceAll("_", " ")}
                      </span>
                      {!n.isRead && (
                        <span className="rounded-full bg-[#ff8c00] px-2 py-0.5 text-[10px] font-bold text-white">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                    <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                      {formatWhen(n.createdAt)}
                    </p>
                  </div>
                </div>

                {!n.isRead && (
                  <button
                    type="button"
                    disabled={markReadMutation.isPending}
                    onClick={() => {
                      markReadMutation.mutate({ id: n.id });
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-bold text-[#e67300] transition hover:bg-orange-50 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Mark read</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {data && data.items.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-3">
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              pageSize={PAGE_SIZE}
              totalItems={data.total}
              itemsCount={data.items.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
