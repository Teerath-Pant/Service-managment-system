import { authForRequest } from "@repo/auth";
import type { Context as HonoContext } from "hono";

export type CreateContextOptions = {
  context: HonoContext;
};

export async function createContext({ context }: CreateContextOptions) {
  const auth = authForRequest(context.req.raw.headers);
  const session = await auth.api.getSession({
    headers: context.req.raw.headers,
  });
  return {
    session,
    requestId: crypto.randomUUID(),
    ip: context.req.header("x-forwarded-for") ?? null,
    userAgent: context.req.header("user-agent") ?? null,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
