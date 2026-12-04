import { z } from "zod";

export const offsetPaginationInputSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});

export type OffsetPaginationInput = z.input<typeof offsetPaginationInputSchema>;
export type OffsetPaginationParsed = z.output<
  typeof offsetPaginationInputSchema
>;

export function offsetPaginationOutputSchema<T extends z.ZodObject>(
  itemSchema: T
) {
  return z.object({
    items: z.array(itemSchema),
    total: z.number().int(),
    page: z.number().int(),
    pageSize: z.number().int(),
    totalPages: z.number().int(),
  });
}

export type OffsetPaginationResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export const cursorPaginationInputSchema = z.object({
  cursor: z.object({ createdAt: z.date(), id: z.uuid() }).nullish(),
  limit: z.number().int().min(1).max(100).default(20),
});

export type CursorPaginationInput = z.input<typeof cursorPaginationInputSchema>;
export type CursorPaginationParsed = z.output<
  typeof cursorPaginationInputSchema
>;

export function cursorPaginationOutputSchema<T extends z.ZodAny>(
  itemSchema: T
) {
  return z.object({
    items: z.array(itemSchema),
    nextCursor: z.object({ createdAt: z.date(), id: z.uuid() }).nullable(),
  });
}

export type CursorPaginationResult<T> = {
  items: T[];
  nextCursor: { createdAt: Date; id: string } | null;
};
