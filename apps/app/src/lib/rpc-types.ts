import type { InferClientOutputs } from '@orpc/client';
import type { RpcContractRouterClient } from '@repo/rpc-contract';

/** Output type of any API: `RPCClientOutputs['cart']['get']`. */
export type RPCClientOutputs = InferClientOutputs<RpcContractRouterClient>;
