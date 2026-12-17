import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bell,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/staff/shared/page-header";

export const Route = createFileRoute("/_panel/notifications")({
  component: NotificationsPage,
});

const PAGE_SIZE = 20;

function NotificationsPage() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const listQuery = useQuery(
    rpc.notifications.list.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
    }),
  );
  const unreadQuery = useQuery(rpc.notifications.unreadCount.queryOptions());

  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const unreadCount = unreadQuery.data?.count ?? 0;

  const refreshNotifications = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.notifications.key(),
    });
  };

  const markReadMutation = useMutation(
    rpc.notifications.markRead.mutationOptions({
      onSuccess: refreshNotifications,
    }),
  );

  const markAllReadMutation = useMutation(
    rpc.notifications.markAllRead.mutationOptions({
      meta: { successMessage: "All notifications marked as read" },
      onSuccess: refreshNotifications,
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="System alerts for new bookings, partner activity, and ticket updates."
        icon={Bell}
        badge={
          unreadCount > 0 ? (
            <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-[#e67300] ring-1 ring-orange-200/70">
              {unreadCount} unread
            </span>
          ) : undefined
        }
        actions={
          unreadCount > 0 ? (
            <button
              type="button"
              disabled={markAllReadMutation.isPending}
              onClick={() => {
                markAllReadMutation.mutate();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-orange-200 hover:text-[#ff8c00] disabled:opacity-50"
            >
              <CheckCheck size={14} /> Mark All Read
            </button>
          ) : undefined
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {listQuery.isLoading && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
            <span className="text-xs font-medium">
              Loading notifications...
            </span>
          </div>
        )}
        {!listQuery.isLoading && items.length === 0 && (
          <div className="py-16 text-center text-sm font-medium text-slate-400">
            No notifications yet.
          </div>
        )}
        {!listQuery.isLoading && items.length > 0 && (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-4 px-6 py-4 transition-colors ${
                  item.isRead ? "bg-white" : "bg-orange-50/40"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    {!item.isRead && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#ff8c00]" />
                    )}
                    <p className="text-sm font-bold text-slate-900">
                      {item.title}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600">{item.message}</p>
                  <p className="text-[11px] font-medium text-slate-400">
                    {item.createdAt.toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                {!item.isRead && (
                  <button
                    type="button"
                    disabled={markReadMutation.isPending}
                    onClick={() => {
                      markReadMutation.mutate({ id: item.id });
                    }}
                    className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#ff8c00] ring-1 ring-orange-200 transition hover:bg-orange-50"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-3 text-xs font-semibold text-slate-500">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 hover:bg-slate-50 disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
