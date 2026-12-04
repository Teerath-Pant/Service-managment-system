import { env } from "@repo/env/server";

export const escapeHtml = (s: string) =>
  s.replaceAll(/[&<>"']/gu, (c) => `&#${c.codePointAt(0)};`);

type Mail = { to: string; subject: string; html: string };

/**
 * Brevo transactional email (HTTP API, no SDK). Free tier: 300 mails/day.
 * Returns the provider response, or null when email is not configured.
 * Never throws: a mail failure must not break the caller.
 */
export async function sendEmail({ to, subject, html }: Mail) {
  if (
    env.BREVO_API_KEY === undefined ||
    env.MAIL_FROM_EMAIL === undefined
  ) {
    console.warn("[mailer] BREVO_API_KEY / MAIL_FROM_EMAIL not set, skipping");
    return null;
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": env.BREVO_API_KEY,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: env.MAIL_FROM_NAME, email: env.MAIL_FROM_EMAIL },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
    });

    const body: unknown = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, body };
  } catch (error) {
    console.error("[mailer] send failed", error);
    return { ok: false, status: 0, body: String(error) };
  }
}
