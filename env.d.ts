// env.d.ts
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      MEDIA_STORAGE?: 'local' | 'r2';
      CLOUDFLARE_ACCOUNT_ID: string;
      MEDIA_R2_ACCESS_KEY_ID?: string;
      MEDIA_R2_BUCKET?: string;
      MEDIA_R2_SECRET_ACCESS_KEY?: string;
      DB_D1_ID: string;
      DB_D1_TOKEN: string;
      BETTER_AUTH_SECRET: string;
      BETTER_AUTH_URL: string;
      NEXT_PUBLIC_SITE_URL?: string;
      ADMIN_EMAIL: string;
      RESEND_API_KEY: string;
      VERCEL_BRANCH_URL?: string;
      VERCEL_PROJECT_PRODUCTION_URL?: string;
      NEXT_PUBLIC_GA_MEASUREMENT_ID?: string;
      VERCEL_OIDC_TOKEN?: string;
    }
  }
}

export {};
