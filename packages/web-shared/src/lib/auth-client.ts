import type { auth } from "@repo/auth";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { serverUrl } from "./urls";

export const authClient = createAuthClient({
  baseURL: serverUrl,
  plugins: [inferAdditionalFields<typeof auth>()],
});


