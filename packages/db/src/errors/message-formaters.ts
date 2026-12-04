// oxlint-disable prefer-named-capture-group
import { capitalize } from "@repo/shared/utils/string";

function humanizeWords(snake: string): string {
  return snake.replaceAll("_", " ");
}

export function humanizeField(field: string): string {
  return field.replace(/_id$/u, "").replaceAll("_", " ");
}

const RULE_PATTERNS: {
  pattern: RegExp;
  format: (...groups: string[]) => string;
}[] = [
  {
    pattern: /^non_negative$/u,
    format: (field) => `${field} can't be negative`,
  },
  {
    pattern: /^not_negative$/u,
    format: (field) => `${field} can't be negative`,
  },
  {
    pattern: /^positive$/u,
    format: (field) => `${field} must be greater than 0`,
  },
  { pattern: /^changed$/u, format: (field) => `${field} must be different` },
  {
    pattern: /^before_(.+)$/u,
    format: (field, other) => `${field} must be before ${humanizeWords(other)}`,
  },
  {
    pattern: /^after_(.+)$/u,
    format: (field, other) => `${field} must be after ${humanizeWords(other)}`,
  },
  {
    pattern: /^less_than_or_equal_to_(.+)$/u,
    format: (field, other) =>
      `${field} can't be greater than ${humanizeWords(other)}`,
  },
  {
    pattern: /^greater_than_or_equal_to_(.+)$/u,
    format: (field, other) =>
      `${field} can't be less than ${humanizeWords(other)}`,
  },
  {
    pattern: /^less_than_(.+)$/u,
    format: (field, other) =>
      `${field} must be less than ${humanizeWords(other)}`,
  },
  {
    pattern: /^greater_than_(.+)$/u,
    format: (field, other) =>
      `${field} must be greater than ${humanizeWords(other)}`,
  },
  {
    pattern: /^between_minus_(\d+)_and_minus_(\d+)$/u,
    format: (field, min, max) => `${field} must be between -${min} and -${max}`,
  },
  {
    pattern: /^between_minus_(\d+)_and_(\d+)$/u,
    format: (field, min, max) => `${field} must be between -${min} and ${max}`,
  },
  {
    pattern: /^(\d+)_to_(\d+)$/u,
    format: (field, min, max) => `${field} must be between ${min} and ${max}`,
  },
];

const LITERAL_OVERRIDES: Record<string, string> = {
  ck_payments_currency: "Currency must be INR",
};

/**
 * Converts a `ck_<table>_<field>_<rule>` constraint name into a human-readable
 * message, e.g. "ck_bookings_subtotal_non_negative" -> "Subtotal can't be negative".
 *
 * Tries every field/rule split (longest field first) and only accepts a split
 * where the ENTIRE remainder matches a known rule pattern — no partial
 * matches, no loose fallback. Returns null if nothing matches, so callers
 * can fall back to a generic message instead of showing garbled text.
 */
export function humanizeCheckConstraint(
  constraint: string,
  table: string
): string | null {
  const override = LITERAL_OVERRIDES[constraint];

  if (override !== undefined) {
    return override;
  }

  const prefix = `ck_${table}_`;

  if (!constraint.startsWith(prefix)) {
    return null;
  }

  const rest = constraint.slice(prefix.length);
  const parts = rest.split("_");

  for (let i = parts.length - 1; i > 0; i -= 1) {
    const field = parts.slice(0, i).join("_");
    const rule = parts.slice(i).join("_");

    for (const { pattern, format } of RULE_PATTERNS) {
      const match = pattern.exec(rule);

      if (match) {
        const groups = [humanizeWords(field), ...match.slice(1)];
        return capitalize(format(...groups));
      }
    }
  }

  return null;
}
