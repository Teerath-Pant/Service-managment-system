import { onError, ORPCError } from "@orpc/server";
import { StaffPermission } from "@repo/shared/enums";
import { RPCHandler } from "@orpc/server/fetch";
import { authForRequest, webOrigins } from "@repo/auth";
import { parseCheckError } from "@repo/db/errors/check-constraint-error";
import { DatabaseError } from "@repo/db/errors/database-error";
import { parseForeignKeyError } from "@repo/db/errors/foreign-key-constraint-error";
import {
  humanizeCheckConstraint,
  humanizeField,
} from "@repo/db/errors/message-formaters";
import { parseUniqueError } from "@repo/db/errors/unique-constraint-error";
import { APIError } from "better-auth/api";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger as honoLogger } from "hono/logger";

import { logger } from "./lib/logger";
import { storage } from "./lib/storage";
import { PartnerProfileService } from "./modules/partner-profiles/service";
import { createContext } from "./rpc/context";
import { resolveOperatorFranchiseId } from "./rpc/procedures";
import { rpcRouter } from "./rpc/router";
import { ImageUploadError } from "./utils/image-uploader";

const app = new Hono();

app.use(honoLogger());
app.use(
  "/*",
  cors({
    origin: webOrigins,
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.on(
  ["POST", "GET"],
  "/api/auth/*",
  async (c) =>
    await authForRequest(c.req.raw.headers).handler(c.req.raw)
);

export const rpcHandler = new RPCHandler(rpcRouter, {
  interceptors: [
    // oxlint-disable-next-line promise/prefer-await-to-callbacks
    onError((error) => {
      logger.error(error);

      const uniqueError = parseUniqueError(error);

      if (uniqueError) {
        throw new ORPCError("CONFLICT", {
          message: `This ${humanizeField(uniqueError.field)} is already taken`,
          cause: uniqueError,
        });
      }

      const fkError = parseForeignKeyError(error);

      if (fkError) {
        throw new ORPCError("BAD_REQUEST", {
          message: `The selected ${humanizeField(fkError.field)} doesn't exist`,
          cause: fkError,
        });
      }

      const checkError = parseCheckError(error);

      if (checkError) {
        const friendly = humanizeCheckConstraint(
          checkError.constraint,
          checkError.table
        );

        throw new ORPCError("BAD_REQUEST", {
          message: friendly ?? "One of the provided values is invalid",
          cause: checkError,
        });
      }

      if (DatabaseError.is(error)) {
        if (error.code === "NOT_FOUND") {
          throw new ORPCError("NOT_FOUND", {
            message: error.message,
            cause: error,
          });
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: error.message,
          cause: error,
        });
      }

      if (ImageUploadError.is(error)) {
        if (error.code === "INVALID_IMAGE") {
          throw new ORPCError("BAD_REQUEST", {
            message: error.message,
            cause: error,
          });
        }

        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: error.message,
          cause: error,
        });
      }

      if (error instanceof APIError) {
        const statusToCode = new Map<number, ORPCError<string, unknown>["code"]>([
          [400, "BAD_REQUEST"],
          [401, "UNAUTHORIZED"],
          [403, "FORBIDDEN"],
          [404, "NOT_FOUND"],
          [409, "CONFLICT"],
          [422, "UNPROCESSABLE_CONTENT"],
        ]);
        const code = statusToCode.get(error.statusCode) ?? "BAD_REQUEST";
        const bodyMessage =
          typeof error.body?.message === "string" && error.body.message !== ""
            ? error.body.message
            : error.message;

        throw new ORPCError(code, {
          message: bodyMessage,
          cause: error,
        });
      }
    }),
  ],
});

// A partner's KYC document image, for the admin / franchise owner / staff who may verify it.
// Same-origin and cookie-checked: a signed storage URL would point at the server's own localhost.
app.get("/api/partner-documents/:id/:side", async (c) => {
  const side = c.req.param("side");
  if (side !== "front" && side !== "back") {
    return c.notFound();
  }
  const { session } = await createContext({ context: c });
  if (!session) {
    return c.text("Not signed in", 401);
  }
  try {
    const franchiseId = await resolveOperatorFranchiseId(
      session.user.id,
      session.user.role ?? "",
      [StaffPermission.verify_partners]
    );
    const { body, contentType } = await PartnerProfileService.getDocumentImage(
      c.req.param("id"),
      side,
      franchiseId
    );
    if (!body) {
      return c.notFound();
    }
    return c.body(body.transformToWebStream(), 200, {
      "Content-Type": contentType ?? "application/octet-stream",
      "Cache-Control": "private, no-store",
    });
  } catch (error) {
    if (error instanceof ORPCError && error.code === "FORBIDDEN") {
      return c.text("Forbidden", 403);
    }
    return c.notFound();
  }
});

// Public images, bucket se stream hoti hain. GARAGE_CDN_URL = <server url>/media
app.get("/media/*", async (c) => {
  const key = decodeURIComponent(c.req.path.slice("/media/".length));

  try {
    const { body, contentType } = await storage.getPublicObject(key);

    if (!body) {
      return c.notFound();
    }

    return c.body(body.transformToWebStream(), 200, {
      "Content-Type": contentType ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    });
  } catch {
    return c.notFound();
  }
});

// oxlint-disable-next-line typescript/consistent-return
app.use("/*", async (c, next) => {
  // oxlint-disable-next-line typescript/no-unsafe-assignment
  const context = await createContext({ context: c });

  const rpcResult = await rpcHandler.handle(c.req.raw, {
    prefix: "/rpc",
    context,
  });

  if (rpcResult.matched) {
    return c.newResponse(rpcResult.response.body, rpcResult.response);
  }

  // oxlint-disable-next-line node/callback-return
  await next();
});

app.get("/", (c) => c.text("OK"));

export default app;
