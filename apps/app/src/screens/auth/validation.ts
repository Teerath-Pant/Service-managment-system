/** Keeps the 10-digit number from whatever was typed or pasted ("+91 98765-43210" → "9876543210"). */
export function cleanPhone(value: string) {
  const digits = value.replace(/\D/g, '');
  return (digits.length > 10 && digits.startsWith('91') ? digits.slice(2) : digits).slice(0, 10);
}

/** Indian mobile numbers: 10 digits starting with 6–9. */
export const isValidPhone = (phone: string) => /^[6-9]\d{9}$/.test(phone);

export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/** better-auth's default minimum. */
export const MIN_PASSWORD = 8;

export const OTP_LENGTH = 4;
export const RESEND_SECONDS = 30;
