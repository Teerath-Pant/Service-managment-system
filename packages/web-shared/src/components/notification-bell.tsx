import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { rpc } from "@shared/lib/rpc";

// In-app notifications, checked every 10 seconds. Render only when signed in.
const NotificationBell = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const countQuery = useQuery(
    rpc.notifications.unreadCount.queryOptions({ refetchInterval: 10_000 }),
  );
  const unread = countQuery.data?.count ?? 0;

  const listQuery = useQuery(
    rpc.notifications.list.queryOptions({
      input: { page: 1, pageSize: 10 },
      enabled: open,
      refetchInterval: 10_000,
    }),
  );

  const readMutation = useMutation(
    rpc.notifications.markAllRead.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.notifications.key(),
        });
      },
    }),
  );

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifications, ${unread} unread`}
        onClick={() => {
          setOpen(!open);
          // Closing the list marks what was shown as read.
          if (open && unread > 0) {
            readMutation.mutate(undefined);
          }
        }}
        className="relative block text-[#1f2937] hover:text-[#ff8c00]"
      >
        <Bell className="h-5 w-5 sm:h-6 sm:w-6" />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-2 bg-[#ff8c00] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-9 z-50 w-72 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
          {listQuery.data?.items.length === 0 && (
            <p className="p-4 text-xs text-slate-400 text-center">
              No notifications yet.
            </p>
          )}
          {listQuery.data?.items.map((n) => (
            <div
              key={n.id}
              className={`p-3 border-b border-slate-100 ${n.isRead ? "" : "bg-orange-50/60"}`}
            >
              <p className="text-xs font-bold text-slate-800">{n.title}</p>
              <p className="text-xs text-slate-500">{n.message}</p>
              <p className="text-[10px] text-slate-400">
                {n.createdAt.toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
