import { z } from "zod";

export const idInputSchema = z.object({ id: z.uuid() });
export const slugInputSchema = z.object({ slug: z.string() });
export const idOrSlugInputSchema = idInputSchema.or(slugInputSchema);

export type IdInputParsed = z.output<typeof idInputSchema>;
export type SlugInputParsed = z.output<typeof slugInputSchema>;
export type IdOrSlugInputParsed = z.output<typeof idOrSlugInputSchema>;
