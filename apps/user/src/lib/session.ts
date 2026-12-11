import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";

import { authClient } from "@shared/lib/auth-client";

// In the browser the cookies go along by themselves. On the server they have
// to be copied from the visitor's request, or the visitor looks logged out.
const cookieHeaders = createIsomorphicFn()
  .server((): Record<string, string> => {
    const cookie = getRequestHeaders().get("cookie");
    return cookie === null ? {} : { cookie };
  })
  .client((): Record<string, string> => ({}));

export const getSession = () =>
  authClient.getSession({ fetchOptions: { headers: cookieHeaders() } });