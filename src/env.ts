import { defineEnvVars } from '@sveltejs/kit/env';

/** Opcional aquí: `config.ts` decide cuál hace falta en cada modo y lo explica si falta. */
const optional = { schema: (value: string | undefined) => value };

/** Variables que lee el portal, todas privadas. SvelteKit solo entrega las que están en esta lista. */
export const variables = defineEnvVars({
	APP_REFERENCE_DATE: optional,
	AUTH_ORIGIN: optional,
	AUTH_SECRET: optional,
	DATABASE_POOL_MAX: optional,
	DATABASE_URL: optional,
	MAIL_FROM: optional,
	MAIL_OUTBOX_DIR: optional,
	MAIL_PROVIDER: optional,
	NODE_ENV: optional,
	PORTAL_DEMO: optional,
	PORTAL_ENTORNO: optional,
	RESEND_API_KEY: optional,
	S3_BUCKET: optional,
	S3_ENDPOINT: optional,
	S3_KEY: optional,
	S3_REGION: optional,
	S3_SECRET: optional,
	SMTP_HOST: optional,
	SMTP_PASS: optional,
	SMTP_PORT: optional,
	SMTP_SECURE: optional,
	SMTP_USER: optional,
	STORAGE_LOCAL_DIR: optional,
	STORAGE_PROVIDER: optional,
	VERCEL: optional,
	VERCEL_ENV: optional,
	VERCEL_PROJECT_PRODUCTION_URL: optional,
	VERCEL_URL: optional
});
