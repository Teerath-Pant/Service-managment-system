import { z } from "zod";

const baseSchema = {
  id: z.uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
};

function omitKeys<T extends z.ZodRawShape, K extends readonly (keyof T)[]>(
  shape: T,
  keys: K
): Omit<T, K[number]> {
  const dropSet = new Set(keys);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const result = {} as Omit<T, K[number]>;
  for (const k of Object.keys(shape) as (keyof T)[]) {
    if (!dropSet.has(k)) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      (result as T)[k] = shape[k];
    }
  }
  return result;
}

export function createCrudSchemas<
  T extends z.ZodRawShape,
  const K extends readonly (keyof T)[],
>(fields: T, readOnlyKeys: K) {
  const outputSchema = z.object({ ...baseSchema, ...fields });

  const writableShape = omitKeys(fields, readOnlyKeys);
  const createSchema = z.object(writableShape);
  const updateSchema = z
    .object(writableShape)
    .partial()
    .extend({ id: z.uuid() });

  return {
    createSchema,
    updateSchema,
    outputSchema,
  };
}
