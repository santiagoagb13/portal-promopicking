# ADR 0014 · Paso a SvelteKit 3

- Estado: aceptada (24/12/2026)
- Contexto: la auditoría de dependencias de la CI (`npm audit --omit=dev --audit-level=high`) falla con SvelteKit 2. Su aviso alto (GHSA-3r8g-jcqq-3p5j) afecta hasta la 3.1.0 y no tiene arreglo en la rama 2. Los adaptadores y Better Auth ya admiten la 3, la condición que ponía el [ADR 0001](0001-sveltekit-frente-a-nextjs.md).

## Decisión

SvelteKit 3.7, con `adapter-vercel` 7, `adapter-node` 6 y TypeScript 6 (lo exige). En el mismo cambio, Vite 8.4 y Better Auth 1.7.32, que también tenían avisos. Svelte no cambia de versión.

## Qué cambia en el código

- **Configuración**: `svelte.config.js` desaparece; todo está en `vite.config.ts`.
- **Variables de entorno**: SvelteKit solo entrega las declaradas en `src/env.ts`. Una variable nueva se añade ahí; si no, TypeScript avisa al leerla con `env` o `serverEnv`.
- **Formularios**: SvelteKit 3 va por defecto a la dirección de la acción, y con `?/accion` se perderían los filtros y la ficha abierta. Los `use:enhance` pasan `navigate: false` a `update` o usan `stay` (`ui/forms.ts`), salvo los de la invitación, que no tienen nada que conservar.
- **Errores**: `handleError` recibe también los de `error(...)`. Se dejan pasar con su mensaje.
- **Ficheros de JS**: la agrupación (marco, iconos, carcasa) se aplica solo a la compilación del navegador, y el arranque de SvelteKit va en un fichero aparte. En el servidor, juntar el marco hacía que las variables de entorno llegaran vacías.
- **Service worker**: vive en `src/service-worker/`, con su propio `tsconfig.json`. `npm run check` también lo comprueba.

## Consecuencias

- **Peso**: SvelteKit 3 añade unos 3 KB comprimidos a cada ruta. Campañas (60,2 KB), Soporte (60,7), el detalle de campaña (62,6) y Aprobaciones (62,8) pasaban del límite de 60 KB del plan. Se sube a 64 KB; Informes y Maestro siguen en 30.

## Pendiente

- Los alias `$lib` y `$components` siguen con la opción `alias`, que funciona pero está obsoleta (avisa en cada compilación). El relevo es `#lib` en `package.json`; toca casi todos los imports, así que va aparte.
