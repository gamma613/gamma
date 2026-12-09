import { db } from '@/lib/db';
import * as schema from '@/lib/db/schema';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { SITE_CONFIG } from './config';

// ----------------------------------------------------------------------

export const auth = betterAuth({
  trustedOrigins: getTrustedOrigins(),
  database: drizzleAdapter(db, {
    provider: 'sqlite',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    async sendResetPassword({ user, url }) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${SITE_CONFIG.name} <${SITE_CONFIG.email.noReply}>`, // Or onboarding@resend.dev for initial testing
          to: user.email,
          subject: `Reset your password for ${SITE_CONFIG.name}`,
          html: `<p>Click <a href="${url}">here</a> to reset your password. This link expires in 1 hour.</p>`,
        }),
      });

      if (!response.ok) {
        console.error('Failed to send password reset email:', await response.text());
      }
    },
  },
});

function getTrustedOrigins() {
  const configuredOrigins = [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    'https://gamma613.ca',
    'https://www.gamma613.ca',
  ];

  return Array.from(
    new Set(
      configuredOrigins.flatMap((value) => {
        if (!value) return [];

        try {
          return [new URL(value.includes('://') ? value : `https://${value}`).origin];
        } catch {
          return [];
        }
      })
    )
  );
}
