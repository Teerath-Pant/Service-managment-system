import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  Menu,
  RefreshCw,
  Shield,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStaffContext } from "@/hooks/use-staff-context";

const SOUND_MUTE_STORAGE_KEY = "staff_notif_sound_muted";

function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [587.33, 880];
    for (const [idx, freq] of notes.entries()) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.05, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.2);
    }
    setTimeout(() => {
      void ctx.close();
    }, 600);
  } catch {
    // Ignore audio context errors when browser blocks autoplay
  }
}

type Props = {
  setSidebarOpen: (open: boolean) => void;
  onOpenNotifications: () => void;
};

function getActivePageQueryKeys(pathname: string) {
  if (pathname === "/") {
    return [
      rpc.dashboard.key(),
      rpc.bookings.listAll.key(),
      rpc.support.listAll.key(),
      rpc.franchiseServices.key(),
      rpc.franchiseWallet.key(),
      rpc.banners.key(),
      rpc.coupons.key(),
    ];
  }
  if (pathname.startsWith("/bookings")) {
    return [rpc.bookings.key()];
  }
  if (pathname.startsWith("/partners")) {
    return [rpc.partners.key()];
  }
  if (pathname.startsWith("/customers")) {
    return [rpc.customerProfiles.key()];
  }
  if (pathname.startsWith("/services")) {
    return [rpc.franchiseServices.key()];
  }
  if (pathname.startsWith("/reports")) {
    return [rpc.dashboard.key(), rpc.franchiseWallet.key()];
  }
  if (pathname.startsWith("/banners")) {
    return [rpc.banners.key()];
  }
  if (pathname.startsWith("/coupons")) {
    return [rpc.coupons.key()];
  }
  if (pathname.startsWith("/support")) {
    return [rpc.support.key()];
  }
  if (pathname.startsWith("/notifications")) {
    return [rpc.notifications.key()];
  }
  return [];
}

export default function StaffHeader({
  setSidebarOpen,
  onOpenNotifications,
}: Props) {
  const { data: sessionData } = authClient.useSession();
  const { staff } = useStaffContext();

  const userName =
    staff?.fullName ??
    sessionData?.user.name ??
    sessionData?.user.email ??
    "Staff";
  const franchiseLabel = staff
    ? `${staff.franchiseName} · ${staff.franchiseCity}`
    : "Franchise Staff";

  const queryClient = useQueryClient();
  const location = useLocation();
  const isFetching = useIsFetching();
  const [refreshing, setRefreshing] = useState(false);
  const [soundMuted, setSoundMuted] = useState(() => {
    try {
      return localStorage.getItem(SOUND_MUTE_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const prevUnreadRef = useRef<number | null>(null);

  const unreadQuery = useQuery(
    rpc.notifications.unreadCount.queryOptions({
      refetchInterval: pollEvery(30_000),
    }),
  );
  const unreadCount = unreadQuery.data?.count ?? 0;

  useEffect(() => {
    if (unreadQuery.isLoading) {
      return;
    }
    if (
      prevUnreadRef.current !== null &&
      unreadCount > prevUnreadRef.current &&
      !soundMuted
    ) {
      playNotificationChime();
    }
    prevUnreadRef.current = unreadCount;
  }, [unreadCount, unreadQuery.isLoading, soundMuted]);

  const toggleSoundMute = () => {
    setSoundMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_MUTE_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      if (!next) {
        playNotificationChime();
      }
      return next;
    });
  };

  const handleRefreshPage = async () => {
    setRefreshing(true);
    try {
      const keys = getActivePageQueryKeys(location.pathname);
      await (keys.length === 0
        ? queryClient.invalidateQueries({ type: "active" })
        : Promise.all(
            keys.map(async (queryKey) => {
              await queryClient.invalidateQueries({ queryKey });
            }),
          ));
    } finally {
      setRefreshing(false);
    }
  };

  const spinning = refreshing || isFetching > 0;

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-7">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#ff8c00] lg:hidden"
          onClick={() => {
            setSidebarOpen(true);
          }}
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden items-center gap-2 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-1.5 sm:flex">
          <Building2 className="h-3.5 w-3.5 text-[#ff8c00]" />
          <span className="max-w-60 truncate text-xs font-bold text-slate-700">
            {franchiseLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => {
            void handleRefreshPage();
          }}
          disabled={refreshing}
          title="Refresh current page"
          aria-label="Refresh current page"
          className="rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 shadow-xs transition-colors hover:border-orange-200 hover:bg-orange-50/70 hover:text-[#e67300] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${spinning ? "animate-spin text-[#ff8c00]" : ""}`}
          />
        </button>

        <button
          type="button"
          onClick={toggleSoundMute}
          title={
            soundMuted
              ? "Notification chime muted — click to enable"
              : "Notification chime enabled — click to mute"
          }
          aria-label={
            soundMuted
              ? "Unmute notification alert sound"
              : "Mute notification alert sound"
          }
          className={`rounded-xl border p-2 shadow-xs transition-colors ${
            soundMuted
              ? "border-slate-200/80 bg-white text-slate-400 hover:bg-slate-50"
              : "border-orange-200/80 bg-orange-50/60 text-[#e67300] hover:bg-orange-100/70"
          }`}
        >
          {soundMuted ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Notifications, ${unreadCount} unread`}
          className="relative rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 shadow-xs transition-colors hover:border-orange-200 hover:bg-orange-50/70 hover:text-[#e67300]"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 rounded-full border-2 border-white bg-[#ff8c00] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white tabular-nums">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-1.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-100 text-[#e67300]">
            <Shield className="h-3.5 w-3.5" />
          </div>
          <span className="max-w-44 truncate text-xs font-bold text-slate-700">
            {userName}
          </span>
        </div>
      </div>
    </header>
  );
}
