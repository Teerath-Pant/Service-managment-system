import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Clock, LogOut } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { signOutStaff } from "@/lib/staff-auth";

const IDLE_WARNING_MS = 25 * 60 * 1000;
const IDLE_LOGOUT_MS = 30 * 60 * 1000;
const CHECK_INTERVAL_MS = 1000;

export function IdleSessionGuard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const lastActivityRef = useRef<number>(0);
  const loggingOutRef = useRef(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);

  const performIdleSignOut = useCallback(async () => {
    if (loggingOutRef.current) {
      return;
    }
    loggingOutRef.current = true;
    try {
      await signOutStaff();
    } finally {
      queryClient.clear();
      toast.info("Signed out automatically due to 30 minutes of inactivity.");
      void navigate({ to: "/login", search: {} });
    }
  }, [navigate, queryClient]);

  const staySignedIn = useCallback(() => {
    lastActivityRef.current = Date.now();
    setSecondsRemaining(null);
  }, []);

  useEffect(() => {
    const startAt = Date.now();
    lastActivityRef.current = startAt;
    let lastRecorded = startAt;
    const onActivity = () => {
      const now = Date.now();
      // While the warning modal is visible, only explicit button click resets idle.
      if (now - lastActivityRef.current >= IDLE_WARNING_MS) {
        return;
      }
      if (now - lastRecorded > 1000) {
        lastRecorded = now;
        lastActivityRef.current = now;
      }
    };

    const events = [
      "mousemove",
      "keydown",
      "mousedown",
      "touchstart",
      "scroll",
    ] as const;

    for (const ev of events) {
      window.addEventListener(ev, onActivity, { passive: true });
    }

    const timer = window.setInterval(() => {
      const idleMs = Date.now() - lastActivityRef.current;
      if (idleMs >= IDLE_LOGOUT_MS) {
        setSecondsRemaining(0);
        void performIdleSignOut();
        return;
      }
      if (idleMs >= IDLE_WARNING_MS) {
        setSecondsRemaining(Math.ceil((IDLE_LOGOUT_MS - idleMs) / 1000));
      } else {
        setSecondsRemaining((prev) => (prev === null ? null : null));
      }
    }, CHECK_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      for (const ev of events) {
        window.removeEventListener(ev, onActivity);
      }
    };
  }, [performIdleSignOut]);

  if (secondsRemaining === null) {
    return null;
  }

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const formatted = `${mins}:${String(secs).padStart(2, "0")}`;

  return (
    <Dialog open>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-bold text-slate-900">
            <Clock size={18} className="text-[#ff8c00]" />
            Session Inactivity Warning
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            No activity detected for 25 minutes. For franchise security, your
            session will sign out automatically in{" "}
            <span className="font-mono font-bold text-slate-900">
              {formatted}
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              void performIdleSignOut();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <LogOut size={13} /> Sign Out Now
          </button>
          <button
            type="button"
            onClick={staySignedIn}
            className="rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#e67e00]"
          >
            Stay Signed In
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
