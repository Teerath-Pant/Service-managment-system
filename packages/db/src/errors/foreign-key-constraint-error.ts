import { DrizzleQueryError } from "drizzle-orm";
import p from "postgres";

export class ForeignKeyConstraintError extends Error {
  public readonly code = "23503";
  public readonly table: string;
  public readonly constraint: string;
  public readonly field: string;

  constructor({
    table,
    field,
    constraint,
    message,
    cause,
  }: {
    table: string;
    field: string;
    constraint: string;
    message: string;
    cause?: unknown;
  }) {
    super(message, { cause });
    this.name = "ForeignKeyConstraintError";

    this.table = table;
    this.constraint = constraint;
    this.field = field;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  static is(error: unknown): error is ForeignKeyConstraintError {
    return error instanceof ForeignKeyConstraintError;
  }
}

/**
 * Parses a Drizzle or raw Postgres foreign key constraint violation error into a structured ForeignKeyConstraintError.
 */
export function parseForeignKeyError(
  error: unknown
): ForeignKeyConstraintError | null {
  let pgErr: p.PostgresError | null = null;

  if (
    error instanceof DrizzleQueryError &&
    error.cause instanceof p.PostgresError
  ) {
    pgErr = error.cause;
  } else if (error instanceof p.PostgresError) {
    pgErr = error;
  }

  if (pgErr && pgErr.code === "23503") {
    const table = pgErr.table_name ?? "unknown";
    const constraint = pgErr.constraint_name ?? "unknown";

    const detail = pgErr.detail ?? "";
    const match = /Key \((?<name>.*?)\)=/u.exec(detail);
    const field = match?.[1] ?? "unknown";

    const message = `Foreign key constraint violation on table "${table}" for field(s) "${field}"`;
    return new ForeignKeyConstraintError({
      table,
      field,
      constraint,
      message,
      cause: error,
    });
  }

  return null;
}
