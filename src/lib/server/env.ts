import * as vars from '$app/env/private';
import type { variables } from '../../env';

export type EnvName = keyof typeof variables;

/** Entorno del servidor. Los scripts con tsx usan en su lugar `scripts/shims/env.ts`. */
export const env: Readonly<Record<EnvName, string | undefined>> = vars;
