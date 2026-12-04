import { DrizzleQueryError } from "drizzle-orm";
import p from "postgres";

export class CheckConstraintError extends Error {
  public readonly code = "23514";
  public readonly table: string;
  public readonly constraint: string;

  constructor({
    table,
    constraint,
    message,
    cause,
  }: {
    table: string;
    constraint: string;
    message: string;
    cause?: unknown;
  }) {
    super(message, { cause });
    this.name = "CheckConstraintError";

    this.table = table;
    this.constraint = constraint;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  static is(error: unknown): error is CheckConstraintError {
    return error instanceof CheckConstraintError;
  }
}

/**
 * Parses a Drizzle or raw Postgres check constraint violation error into a structured CheckConstraintError.
 */
export function parseCheckError(error: unknown): CheckConstraintError | null {
  let pgErr: p.PostgresError | null = null;

  if (
    error instanceof DrizzleQueryError &&
    error.cause instanceof p.PostgresError
  ) {
    pgErr = error.cause;
  } else if (error instanceof p.PostgresError) {
    pgErr = error;
  }

  if (pgErr && pgErr.code === "23514") {
    const table = pgErr.table_name ?? "unknown";
    const constraint = pgErr.constraint_name ?? "unknown";

    const message = `Check constraint "${constraint}" violated on table "${table}"`;
    return new CheckConstraintError({
      table,
      constraint,
      message,
      cause: error,
    });
  }

  return null;
}
