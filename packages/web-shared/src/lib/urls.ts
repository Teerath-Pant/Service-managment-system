import { env } from "@repo/env/web";

// Same host the page was opened from, so localhost and a LAN address both work.
const sameHost = (port: number) =>{
  if (typeof window === "undefined") {
    return `http://localhost:${port}`;
  }
  return `${window.location.protocol}//${window.location.hostname}:${port}`;
}
export const serverUrl = env.VITE_SERVER_URL ?? sameHost(3000);
export const partnerUrl = env.VITE_PARTNER_URL ?? sameHost(3002);
