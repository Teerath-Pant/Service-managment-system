import { pollEvery } from "@shared/lib/smart-polling";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Bell, Check, CheckCheck, Loader2, RefreshCw, X } from "lucide-react";
import { rpc } from "@shared/lib/rpc";

const PAGE_SIZE = 12;

const formatWhen = (d: Date) =>
  d.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const NotificationBell = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const close = () => {
    setOpen(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    if (open) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const countQuery = useQuery(
    rpc.notifications.unreadCount.queryOptions({
      refetchInterval: pollEvery(30_000),
    }),
  );
  const unread = countQuery.data?.count ?? 0;

  const listQuery = useInfiniteQuery(
    rpc.notifications.list.infiniteOptions({
      input: (pageParam: number) => ({
        page: pageParam,
        pageSize: PAGE_SIZE,
      }),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
      enabled: open,
      refetchInterval: pollEvery(30_000),
    }),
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

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = listQuery;

  const items = useMemo(() => {
    const seen = new Set<string>();
    const list = [];
    for (const pg of data?.pages ?? []) {
      for (const item of pg.items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          list.push(item);
        }
      }
    }
    return list;
  }, [data]);

  const total = data?.pages[0]?.total ?? 0;

  let countSummary = "Loading…";
  if (data !== undefined) {
    countSummary =
      total > items.length
        ? `Showing ${items.length} of ${total}`
        : `${total} total`;
  }

  // Portalled to <body> so the sticky navbar can't clip or cover the drawer.
  const drawer =
    typeof document === "undefined"
      ? null
      : createPortal(
          <>
            <div
              role="presentation"
              onClick={close}
              className={`fixed inset-0 z-60 bg-slate-900/35 backdrop-blur-xs transition-opacity duration-300 ${
                open
                  ? "pointer-events-auto opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
            />

            <aside
              aria-label="Notifications drawer"
              aria-hidden={!open}
              inert={!open}
              className={`fixed inset-y-0 right-0 z-70 flex w-full max-w-md flex-col border-l border-slate-200/90 bg-white shadow-2xl transition-transform duration-300 ease-out ${
                open ? "translate-x-0" : "translate-x-full"
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-extrabold text-slate-900">
                        Notifications
                      </h2>
                      {unread > 0 && (
                        <span className="rounded-full bg-[#ff8c00] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                          {unread} new
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-slate-400">
                      Your latest updates &amp; alerts
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Refresh notifications"
                    onClick={() => {
                      void invalidate();
                    }}
                    className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isFetching && !isFetchingNextPage ? "animate-spin text-[#ff8c00]" : ""}`}
                    />
                  </button>
                  <button
                    type="button"
                    aria-label="Close notifications"
                    onClick={close}
                    className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-2.5">
                <span className="text-xs font-semibold text-slate-500">
                  {countSummary}
                </span>
                <button
                  type="button"
                  disabled={unread === 0 || markAllReadMutation.isPending}
                  onClick={() => {
                    markAllReadMutation.mutate();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#e67300] ring-1 ring-orange-200/80 transition hover:bg-orange-50 disabled:opacity-40"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>
                    {markAllReadMutation.isPending
                      ? "Marking…"
                      : "Mark all read"}
                  </span>
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
                {isLoading && (
                  <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
                    <Loader2 className="h-5 w-5 animate-spin text-slate-300" />
                    <span className="text-xs font-medium">
                      Loading notifications…
                    </span>
                  </div>
                )}

                {!isLoading && items.length === 0 && (
                  <div className="flex flex-col items-center justify-center gap-2 px-6 py-20 text-center text-slate-400">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-300">
                      <Bell className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-bold text-slate-600">
                      All caught up!
                    </p>
                    <p className="text-xs text-slate-400">
                      New updates will appear here.
                    </p>
                  </div>
                )}

                {!isLoading &&
                  items.map((n) => (
                    <div
                      key={n.id}
                      className={`px-5 py-4 transition-colors ${
                        n.isRead
                          ? "bg-white hover:bg-slate-50/60"
                          : "bg-orange-50/45"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                            n.isRead ? "bg-slate-200" : "bg-[#ff8c00]"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900">
                              {n.title}
                            </p>
                            <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                              {n.type.replaceAll("_", " ")}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {n.message}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-slate-400">
                              {formatWhen(n.createdAt)}
                            </span>
                            {!n.isRead && (
                              <button
                                type="button"
                                disabled={markReadMutation.isPending}
                                onClick={() => {
                                  markReadMutation.mutate({ id: n.id });
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-white px-2 py-1 text-[11px] font-bold text-[#e67300] transition hover:bg-orange-50 disabled:opacity-50"
                              >
                                <Check className="h-3 w-3" />
                                <span>Mark read</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                {!isLoading && hasNextPage && (
                  <div className="px-5 py-4">
                    <button
                      type="button"
                      disabled={isFetchingNextPage}
                      onClick={() => {
                        void fetchNextPage();
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50/70 px-4 py-2.5 text-xs font-bold text-[#e67300] transition-colors hover:border-[#ff8c00] hover:bg-[#ff8c00] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isFetchingNextPage ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Loading more…</span>
                        </>
                      ) : (
                        <span>
                          Load more
                        </span>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </aside>
          </>,
          document.body,
        );

  return (
    <>
      <button
        type="button"
        aria-label={`Notifications, ${unread} unread`}
        onClick={() => {
          setOpen(true);
        }}
        className="relative block text-[#1f2937] hover:text-[#ff8c00]"
      >
        <Bell className="h-5 w-5 sm:h-6 sm:w-6" />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-2 rounded-full border-2 border-white bg-[#ff8c00] px-1.5 py-0.5 text-[9px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>
      {drawer}
    </>
  );
};

export default NotificationBell;
