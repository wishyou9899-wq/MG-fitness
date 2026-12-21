import { getServerEnv } from "@/lib/env";

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

/**
 * Non-blocking transactional email sender via Resend HTTP API.
 * Logs cleanly if Resend is not yet configured or fails — never drops DB records.
 */
export async function sendTransactionalEmail(input: SendEmailInput): Promise<void> {
  const env = getServerEnv();
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [input.to],
        subject: input.subject,
        html: input.html,
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error("Resend API returned non-2xx:", response.status, text);
    }
  } catch (err) {
    console.error("Failed to send transactional email:", err);
  }
}
