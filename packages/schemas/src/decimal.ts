import { Decimal } from "@repo/decimal";
import { z } from "zod";

type DecimalSchemaOptions = {
  fieldName?: string;
  maxDecimalPlaces?: number;
  min?: number | string;
  max?: number | string;
};

const buildDecimalSchema = (fieldName = "Value") =>
  z
    .union([z.string(), z.number()])
    .refine((val) => {
      try {
        const d = new Decimal(val);
        return d.toString() !== "";
      } catch {
        return false;
      }
    }, `${fieldName} must be a valid decimal number`)
    .transform((val) => new Decimal(val));

export type DecimalInput = z.input<ReturnType<typeof buildDecimalSchema>>;

type SignCheck = {
  test: (d: Decimal) => boolean;
  message: (fieldName: string) => string;
};

const createDecimalSchema = (
  signCheck: SignCheck,
  opts: DecimalSchemaOptions = {}
) => {
  const { fieldName = "Value", maxDecimalPlaces = 2, min, max } = opts;

  return buildDecimalSchema(fieldName)
    .superRefine((d, ctx) => {
      if (!d.isFinite()) {
        ctx.addIssue({
          code: "custom",
          message: `${fieldName} must be finite`,
        });
        return;
      }
      if (!signCheck.test(d)) {
        ctx.addIssue({ code: "custom", message: signCheck.message(fieldName) });
      }
      if (d.decimalPlaces() > maxDecimalPlaces) {
        ctx.addIssue({
          code: "custom",
          message: `${fieldName} must have up to ${maxDecimalPlaces} decimal places`,
        });
      }
      if (min !== undefined && !d.gte(new Decimal(min))) {
        ctx.addIssue({
          code: "custom",
          message: `${fieldName} must be at least ${min}`,
        });
      }
      if (max !== undefined && !d.lte(new Decimal(max))) {
        ctx.addIssue({
          code: "custom",
          message: `${fieldName} must be at most ${max}`,
        });
      }
    })
    .transform((d) => d.toString());
};

export const positiveDecimalSchema = (opts: DecimalSchemaOptions = {}) =>
  createDecimalSchema(
    {
      test: (d) => d.greaterThan(0),
      message: (f) => `${f} must be greater than 0`,
    },
    opts
  );

export const nonNegativeDecimalSchema = (opts: DecimalSchemaOptions = {}) =>
  createDecimalSchema(
    { test: (d) => d.gte(0), message: (f) => `${f} must be non-negative` },
    opts
  );
