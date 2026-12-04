type PaginateArgs<TItem> =
  | {
      queryFn: (limit: number, offset: number) => Promise<TItem[]>;
      countQuery: Promise<{ value: number }[]>;
      page: number;
      pageSize: number;
    }
  | {
      query: {
        limit: (value: number) => {
          offset: (value: number) => Promise<TItem[]>;
        };
      };
      countQuery: Promise<{ value: number }[]>;
      page: number;
      pageSize: number;
    };

export async function paginate<TItem>(args: PaginateArgs<TItem>): Promise<{
  items: TItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const { countQuery, page, pageSize } = args;
  const offset = (page - 1) * pageSize;

  const [items, [totalResult]] = await Promise.all([
    "queryFn" in args
      ? args.queryFn(pageSize, offset)
      : args.query.limit(pageSize).offset(offset),
    countQuery,
  ]);

  const totalPages = Math.ceil((totalResult?.value ?? 0) / pageSize);

  return {
    items,
    total: totalResult?.value ?? 0,
    page,
    pageSize,
    totalPages,
  };
}
