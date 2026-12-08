import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_SERVER_URL: z.url(),
    // Where the partner app lives (customer app links to its login).
    VITE_PARTNER_URL: z.url().default("http://localhost:3002"),
  },
  // oxlint-disable-next-line oxc/no-unsafe-assignment, oxc/no-unsafe-member-access, oxc/no-unsafe-type-assertion typescript/no-explicit-any
  runtimeEnv: (import.meta as any).env,
  skipValidation: Boolean(process.env.SKIP_ENV_VALIDATION),
  emptyStringAsUndefined: true,
});
