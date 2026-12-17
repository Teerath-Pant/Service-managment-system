import type { ReactNode } from "react";

function formatIndianDigits(digits: string): string {
  if (digits.length <= 3) {
    return digits;
  }
  const lastThree = digits.slice(-3);
  const leading = digits
    .slice(0, -3)
    .replaceAll(/\B(?=(?:\d{2})+(?!\d))/gu, ",");
  return `${leading},${lastThree}`;
}

function formatIndianNumericString(
  raw: string,
  currencyPrefix: string,
): string {
  const isNegative = raw.startsWith("-");
  const unsigned = isNegative ? raw.slice(1) : raw;
  const dotIndex = unsigned.indexOf(".");
  const intPart = dotIndex === -1 ? unsigned : unsigned.slice(0, dotIndex);
  const decPart = dotIndex === -1 ? "" : unsigned.slice(dotIndex);
  const formattedInt = formatIndianDigits(intPart);
  const sign = isNegative ? "-" : "";
  return `${sign}${currencyPrefix}${formattedInt}${decPart}`;
}

function formatDisplayValue(value: ReactNode): ReactNode {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value.toLocaleString("en-IN");
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("₹")) {
      const numericRaw = trimmed.slice(1).replaceAll(",", "").trim();
      if (/^-?\d+(?:\.\d+)?$/u.test(numericRaw)) {
        return formatIndianNumericString(numericRaw, "₹");
      }
    } else if (/^-?\d+(?:\.\d+)?$/u.test(trimmed)) {
      return formatIndianNumericString(trimmed, "");
    }
  }

  return value;
}

/**
 * Formats stat card values with Indian comma grouping (without lossy rounding)
 * and computes an adaptive font-size class so large numbers fit inside cards
 * cleanly without overflowing or truncating digits.
 */
export function formatStatValue(
  value: ReactNode,
  featured = false,
): {
  display: ReactNode;
  textClass: string;
} {
  const display = formatDisplayValue(value);

  const length =
    typeof display === "string" || typeof display === "number"
      ? String(display).trim().length
      : 0;

  let textClass: string;
  if (length <= 10) {
    textClass = featured ? "text-2xl sm:text-3xl" : "text-2xl";
  } else if (length <= 13) {
    textClass = featured ? "text-xl sm:text-2xl" : "text-xl";
  } else if (length <= 16) {
    textClass = featured ? "text-lg sm:text-xl" : "text-lg";
  } else if (length <= 20) {
    textClass = featured ? "text-base sm:text-lg" : "text-base";
  } else {
    textClass = featured ? "text-sm sm:text-base" : "text-sm";
  }

  return { display, textClass };
}
