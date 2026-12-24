import type { ContactFormInput } from '../types/portfolio';

export interface EmailSendResult {
  sent: boolean;
  needsActivation?: boolean;
  message?: string;
}

const DEFAULT_RECIPIENT_EMAIL = 'fahiim.shahriiar@gmail.com';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function resolveRecipientEmail(rawEmail?: string): string {
  const trimmed = (rawEmail ?? '').trim();
  return EMAIL_PATTERN.test(trimmed) ? trimmed : DEFAULT_RECIPIENT_EMAIL;
}

export async function sendContactEmailToGmail(
  input: ContactFormInput,
  recipientEmail?: string
): Promise<EmailSendResult> {
  const targetEmail = resolveRecipientEmail(recipientEmail);
  const name = input.name.trim().slice(0, 120);
  const email = input.email.trim().slice(0, 160);
  const subject = input.subject.trim().slice(0, 200);
  const message = input.message.trim().slice(0, 4000);

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), 12000);

  let response: Response;
  try {
    response = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          _replyto: email,
          _subject: `[fahimshahriar.com.bd] ${subject}`,
          _template: 'table',
          _captcha: 'false',
        }),
      }
    );
  } finally {
    globalThis.clearTimeout(timeoutId);
  }

  let payload: { success?: boolean | string; message?: string } = {};
  try {
    payload = (await response.json()) as { success?: boolean | string; message?: string };
  } catch {
    // ignore non-json responses
  }

  const succeeded =
    response.ok && (payload.success === true || payload.success === 'true');
  const rawMsg = typeof payload.message === 'string' ? payload.message : '';
  const needsActivation = /activation/i.test(rawMsg);

  return {
    sent: succeeded,
    needsActivation,
    message: rawMsg || undefined,
  };
}
