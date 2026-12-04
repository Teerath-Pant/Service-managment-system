import { implement } from "@orpc/server";
import { rpcContract } from "@repo/rpc-contract";

import type { Context } from "./context";

const os = implement(rpcContract);

export const o = os.$context<Context>();
