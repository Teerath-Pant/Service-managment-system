import { serve } from "@hono/node-server";

import app from "./app";
import { setupRealtime } from "./realtime/ws";
import { startAssignmentExpiryJob } from "./jobs/assignment-expiry";

const injectWebSocket = setupRealtime(app);

const server = serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  }
);

injectWebSocket(server);

startAssignmentExpiryJob();
