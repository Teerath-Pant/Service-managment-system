import { createORPCClient } from "@orpc/client";
import type { InferClientOutputs } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import type { RpcContractRouterClient } from "@repo/rpc-contract";

import { serverUrl } from "./urls";

export type RPCClientOutputs = InferClientOutputs<RpcContractRouterClient>;

const link = new RPCLink({
  url: `${serverUrl}/rpc`,
  async fetch(url, options) {
    return await fetch(url, {
      ...options,
      credentials: "include",
    });
  },
});

const client = createORPCClient<RpcContractRouterClient>(link);

export const rpc = createTanstackQueryUtils(client);
