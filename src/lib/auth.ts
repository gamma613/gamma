import { db } from '@/lib/db';
import * as schema from '@/lib/db/schema';
import { userRole } from '@/lib/db/schema/auth';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { customSession } from 'better-auth/plugins';
import { eq } from 'drizzle-orm';
import { SITE_CONFIG } from './config';
import { sendEmail } from './email';

// ----------------------------------------------------------------------

export const auth = betterAuth({
  trustedOrigins: getTrustedOrigins(),
  database: drizzleAdapter(db, {
    provider: 'sqlite',
    schema,
  }),
  plugins: [
    customSession(async ({ user, session }) => {
      const roleRows = await db
        .select({ role: userRole.role })
        .from(userRole)
        .where(eq(userRole.userId, user.id));

      return {
        user: { ...user, roles: roleRows.map(({ role }) => role) },
        session,
      };
    }),
  ],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    async sendResetPassword({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: `Reset your password for ${SITE_CONFIG.name}`,
        html: `<p>Click <a href="${url}">here</a> to reset your password. This link expires in 1 hour.</p>`,
        errorLabel: 'password reset email',
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    async sendVerificationEmail({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: `Verify your email for ${SITE_CONFIG.name}`,
        html: `<p>Click <a href="${url}">here</a> to verify your email address for ${SITE_CONFIG.name}.</p>`,
        errorLabel: 'verification email',
      });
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
