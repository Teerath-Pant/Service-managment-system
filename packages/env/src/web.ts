import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    // Both are optional: when empty, the address the page was opened from is
    // reused (localhost or a LAN IP), on ports 3000 and 3002.
    VITE_SERVER_URL: z.url().optional(),
    // Where the partner app lives (customer app links to its login).
    VITE_PARTNER_URL: z.url().optional(),
  },
  // oxlint-disable-next-line oxc/no-unsafe-assignment, oxc/no-unsafe-member-access, oxc/no-unsafe-type-assertion typescript/no-explicit-any
  runtimeEnv: (import.meta as any).env,
  skipValidation: Boolean(process.env.SKIP_ENV_VALIDATION),
  emptyStringAsUndefined: true,
});
