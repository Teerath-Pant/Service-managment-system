export function capitalize(str: string): string {
  const len = str.length;

  if (len === 0) {
    return "";
  }
  if (len === 1) {
    return str.toUpperCase();
  }

  return `${str.charAt(0).toUpperCase()}${str.slice(1)}`;
}
