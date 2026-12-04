export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replaceAll(/[^\w\s-]/gu, "")
    .replaceAll(/[\s_-]+/gu, "-")
    .replaceAll(/^-+|-+$/gu, "");
}
