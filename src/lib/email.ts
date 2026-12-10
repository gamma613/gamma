import { SITE_CONFIG } from './config';

// ----------------------------------------------------------------------

export async function sendEmail({
  to,
  subject,
  html,
  errorLabel = 'email',
}: {
  to: string;
  subject: string;
  html: string;
  errorLabel?: string;
}): Promise<boolean> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (!resendApiKey) {
    console.error(`Failed to send ${errorLabel}: RESEND_API_KEY is not configured.`);
    return false;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${SITE_CONFIG.name} <${SITE_CONFIG.email.noReply}>`,
        to,
        subject,
        html,
      }),
    });

    if (!response.ok) {
      console.error(`Failed to send ${errorLabel}:`, await response.text());
      return false;
    }

    return true;
  } catch (error) {
    console.error(`Error sending ${errorLabel}:`, error);
    return false;
  }
}
