// Sustituto de `$lib/server/env` para los scripts que se ejecutan con tsx fuera de SvelteKit.
export const env = process.env as Record<string, string | undefined>;
