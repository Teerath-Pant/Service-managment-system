// oxlint-disable typescript/no-unsafe-type-assertion typescript/no-unsafe-return typescript/strict-boolean-expressions
export function getChangedFields<
  T extends Record<PropertyKey, unknown>,
  U extends Partial<T> & Record<PropertyKey, unknown>,
>(source: T, updated: U): Partial<U> {
  const result = {} as Partial<U>;

  for (const key in updated) {
    if (
      !(key in source) ||
      updated[key] !== (source as Record<PropertyKey, unknown>)[key]
    ) {
      result[key] = updated[key];
    }
  }

  return result;
}

type EmptyStringToUndefined<T> = T extends ""
  ? undefined
  : T extends (infer U)[]
    ? EmptyStringToUndefined<U>[]
    : T extends object
      ? { [K in keyof T]: EmptyStringToUndefined<T[K]> }
      : T;

export function emptyStringsToUndefined<T>(
  value: T
): EmptyStringToUndefined<T> {
  if (typeof value === "string" && value.trim() === "") {
    return undefined as EmptyStringToUndefined<T>;
  }

  if (Array.isArray(value)) {
    return value.map((item) =>
      emptyStringsToUndefined(item)
    ) as EmptyStringToUndefined<T>;
  }

  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};

    for (const [key, val] of Object.entries(value)) {
      result[key] = emptyStringsToUndefined(val);
    }

    return result as EmptyStringToUndefined<T>;
  }

  return value as EmptyStringToUndefined<T>;
}
