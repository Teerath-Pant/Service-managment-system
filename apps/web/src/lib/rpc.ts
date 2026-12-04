import { createORPCClient } from "@orpc/client";
import type { InferClientOutputs } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { env } from "@repo/env/web";
import type { RpcContractRouterClient } from "@repo/rpc-contract";

export type RPCClientOutputs = InferClientOutputs<RpcContractRouterClient>;

const link = new RPCLink({
  url: `${env.VITE_SERVER_URL}/rpc`,
  async fetch(url, options) {
    return await fetch(url, {
      ...options,
      credentials: "include",
    });
  },
});

const client = createORPCClient<RpcContractRouterClient>(link);

export const rpc = createTanstackQueryUtils(client);
