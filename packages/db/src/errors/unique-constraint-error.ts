import { DrizzleQueryError } from "drizzle-orm";
import p from "postgres";

export class UniqueConstraintError extends Error {
  public readonly code = "23505";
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
    this.name = "UniqueConstraintError";

    this.table = table;
    this.constraint = constraint;
    this.field = field;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  static is(error: unknown): error is UniqueConstraintError {
    return error instanceof UniqueConstraintError;
  }
}

/**
 * Parses a Drizzle or raw Postgres unique constraint violation error into a structured UniqueConstraintError.
 */
export function parseUniqueError(error: unknown): UniqueConstraintError | null {
  let pgErr: p.PostgresError | null = null;

  if (
    error instanceof DrizzleQueryError &&
    error.cause instanceof p.PostgresError
  ) {
    pgErr = error.cause;
  } else if (error instanceof p.PostgresError) {
    pgErr = error;
  }

  if (pgErr && pgErr.code === "23505") {
    const table = pgErr.table_name ?? "unknown";
    const constraint = pgErr.constraint_name ?? "unknown";

    const detail = pgErr.detail ?? "";
    const match = /Key \((?<name>.*?)\)=/u.exec(detail);
    const field = match?.[1] ?? "unknown";

    const message = `Unique constraint violation on table "${table}" for field(s) "${field}"`;
    return new UniqueConstraintError({
      table,
      field,
      constraint,
      message,
      cause: error,
    });
  }

  return null;
}
