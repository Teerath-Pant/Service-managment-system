type DuplicateError = {
  readonly __error__: "defineEnum values must be unique";
};

type HasDuplicate<
  T extends readonly string[],
  Seen extends readonly string[] = [],
> = T extends readonly [
  infer Head extends string,
  ...infer Tail extends readonly string[],
]
  ? Head extends Seen[number]
    ? true
    : HasDuplicate<Tail, readonly [...Seen, Head]>
  : false;

type NoDuplicates<T extends readonly string[]> =
  HasDuplicate<T> extends true ? DuplicateError : unknown;

export type DefinedEnum<T extends readonly string[]> = {
  readonly [K in T[number]]: K;
} & {
  readonly values: T;
  readonly $type: T[number];
};

export const defineEnum = <const T extends readonly [string, ...string[]]>(
  values: T & NoDuplicates<T>
): DefinedEnum<T> => {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const obj = Object.fromEntries(values.map((v) => [v, v])) as {
    [K in T[number]]: K;
  };

  return {
    ...obj,
    values,
    get $type(): T[number] {
      throw new Error(
        "`$type` is a type-only property and cannot be accessed at runtime. Use it only as `typeof MyEnum.$type`."
      );
    },
  };
};
