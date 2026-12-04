import { z } from "zod";

export const healthCheckOutputSchema = z.object({
  status: z.string(),
});
