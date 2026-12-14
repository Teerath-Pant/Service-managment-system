// One WebSocket to the server (apps/server/src/realtime/ws.ts) for live
// events and the partner's live position. Reconnects by itself.
import { serverUrl } from "./urls";

export type RealtimeMessage =
  | { type: "notification" }
  | { type: "pong" }
  | {
      type: "partner_location";
      bookingId: string;
      lat: number;
      lng: number;
      at: number;
    };

export type OutgoingMessage =
  | { type: "ping" }
  | { type: "watch"; bookingId: string }
  | { type: "location"; bookingId: string; lat: number; lng: number };

type Listener = (message: RealtimeMessage) => void;

const PING_EVERY_MS = 25_000;
const MAX_RETRY_MS = 30_000;

const listeners = new Set<Listener>();
// Sent again after every reconnect (e.g. "watch this booking").
const openHandlers = new Set<() => void>();

let socket: WebSocket | null = null;
let wanted = false;
let retries = 0;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let pingTimer: ReturnType<typeof setInterval> | undefined;

const wsUrl = () => `${serverUrl.replace(/^http/u, "ws")}/ws`;

const isMessage = (value: unknown): value is RealtimeMessage =>
  typeof value === "object" &&
  value !== null &&
  "type" in value &&
  typeof value.type === "string";

const open = () => {
  if (!wanted || typeof WebSocket === "undefined" || socket !== null) {
    return;
  }
  const ws = new WebSocket(wsUrl());
  socket = ws;

  ws.addEventListener("open", () => {
    retries = 0;
    clearInterval(pingTimer);
    pingTimer = setInterval(() => {
      sendRealtime({ type: "ping" });
    }, PING_EVERY_MS);
    for (const handler of openHandlers) {
      handler();
    }
  });

  ws.addEventListener("message", (event) => {
    try {
      const message: unknown = JSON.parse(String(event.data));
      if (isMessage(message)) {
        for (const listener of listeners) {
          listener(message);
        }
      }
    } catch {
      // Not ours; ignore.
    }
  });

  ws.addEventListener("close", () => {
    clearInterval(pingTimer);
    socket = null;
    if (!wanted) {
      return;
    }
    // 1 s, 2 s, 4 s ... up to 30 s.
    const delay = Math.min(MAX_RETRY_MS, 1000 * 2 ** retries);
    retries += 1;
    retryTimer = setTimeout(open, delay);
  });
};

export const connectRealtime = () => {
  wanted = true;
  open();
};

export const disconnectRealtime = () => {
  wanted = false;
  clearTimeout(retryTimer);
  clearInterval(pingTimer);
  socket?.close();
  socket = null;
};

/** Runs on every (re)connect, and now if already connected. */
export const onRealtimeOpen = (handler: () => void) => {
  openHandlers.add(handler);
  if (socket?.readyState === WebSocket.OPEN) {
    handler();
  }
  return () => {
    openHandlers.delete(handler);
  };
};

export const subscribeRealtime = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const sendRealtime = (message: OutgoingMessage): boolean => {
  if (socket?.readyState !== WebSocket.OPEN) {
    return false;
  }
  socket.send(JSON.stringify(message));
  return true;
};
