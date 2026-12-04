export type DatabaseErrorCode =
  | "INSERT_FAILED"
  | "UPDATE_FAILED"
  | "DELETE_FAILED"
  | "NOT_FOUND";

export class DatabaseError extends Error {
  public readonly code: DatabaseErrorCode;
  public readonly entity: string;

  constructor(message: string, code: DatabaseErrorCode, entity: string) {
    super(message);
    this.name = "DatabaseError";
    this.code = code;
    this.entity = entity;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static is(error: unknown): error is DatabaseError {
    return error instanceof DatabaseError;
  }
}
