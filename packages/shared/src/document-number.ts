import type { DocumentType } from "./enums";

// KYC document numbers, checked by the format each document really has. Used by
// the partner forms and by the server, so a wrong number is refused in both places.

type Rule = {
  /** What the number must look like, once spaces and dashes are removed and letters are upper case. */
  pattern: RegExp;
  /** Shown under the field. */
  hint: string;
  /** Message when the number does not fit. */
  message: string;
  /** Longest number the field accepts (the formatted form, with spaces). */
  maxLength: number;
};

export const DOCUMENT_NUMBER_RULES: Record<DocumentType, Rule> = {
  // 12 digits; a real Aadhaar never starts with 0 or 1.
  aadhaar: {
    pattern: /^[2-9]\d{11}$/u,
    hint: "12 digits, e.g. 2345 6789 0123",
    message: "Aadhaar number must be exactly 12 digits (it cannot start with 0 or 1)",
    maxLength: 14,
  },
  // 5 letters, 4 digits, 1 letter. The 4th letter is the holder type (P = person, C = company, ...).
  pan: {
    pattern: /^[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z]$/u,
    hint: "10 characters: 5 letters, 4 digits, 1 letter, e.g. ABCPE1234F",
    message:
      "PAN must be 10 characters: 5 letters, 4 digits, then 1 letter (e.g. ABCPE1234F)",
    maxLength: 10,
  },
  // 1 letter, then 7 digits.
  passport: {
    pattern: /^[A-PR-WY][1-9]\d{5}[1-9]$/u,
    hint: "1 letter followed by 7 digits, e.g. K1234567",
    message: "Passport number must be 1 letter followed by 7 digits (e.g. K1234567)",
    maxLength: 8,
  },
  // State code (2 letters), RTO code (2 digits), year (4 digits), serial (7 digits).
  driving_license: {
    pattern: /^[A-Z]{2}\d{2}(?:19|20)\d{2}\d{7}$/u,
    hint: "15 characters: state, RTO, year, serial, e.g. UK04 20190012345",
    message:
      "Driving licence must be 15 characters: 2-letter state, 2-digit RTO, 4-digit year, 7-digit number (e.g. UK04 20190012345)",
    maxLength: 17,
  },
};

/** Spaces and dashes taken out, letters upper case: the form that is stored and compared. */
export const normalizeDocumentNumber = (raw: string): string =>
  raw.replaceAll(/[\s-]+/gu, "").toUpperCase();

/** The reason a number is wrong for this document type, or null when it is fine. */
export const documentNumberError = (
  type: DocumentType,
  raw: string
): string | null => {
  const value = normalizeDocumentNumber(raw);
  if (value === "") {
    return "Document number is required";
  }
  return DOCUMENT_NUMBER_RULES[type].pattern.test(value)
    ? null
    : DOCUMENT_NUMBER_RULES[type].message;
};
