import { Role } from "@repo/shared/enums";
import { z } from "zod";

import { createCrudSchemas } from "./utils/factory";

const userFields = {
  name: z.string(),
  email: z.email(),
  emailVerified: z.boolean(),
  phone: z.string().nullable(),
  image: z.string().nullable(),
  role: z.enum(Role.values),
  isActive: z.boolean(),
};

export const userSchemas = createCrudSchemas(userFields, []);
