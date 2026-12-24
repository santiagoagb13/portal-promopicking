import adapterNode from '@sveltejs/adapter-node';
import adapterVercel from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const SHELL_ICON_NAMES = [
	'arrow-up-down',
	'bell',
	'chart-column',
	'check',
	'circle-alert',
	'ellipsis',
	'file-check',
	'info',
	'life-buoy',
	'log-out',
	'megaphone',
	'monitor',
	'moon',
	'package',
	'package-check',
	'qr-code',
	'refresh-cw',
	'search',
	'shopping-cart',
	'store',
	'sun',
	'user-cog',
	'user-round',
	'x'
];

const SHELL_ICONS = new RegExp(
	`node_modules[\\\\/]@lucide[\\\\/]svelte[\\\\/]dist[\\\\/](Icon\\.svelte|context|defaultAttributes|icons[\\\\/](${SHELL_ICON_NAMES.join('|')})\\.(svelte|js))`
);
/**
 * Arranque de SvelteKit: primero guarda los datos de la página (payload) y después carga el resto
 * con un `import()`. Tiene que quedar fuera del marco: en el mismo fichero, el marco se ejecutaría
 * antes de tener esos datos (y el build falla al no encontrar el fragmento).
 */
const BOOT_DATA = /@sveltejs[\\/]kit[\\/]src[\\/]runtime[\\/]client[\\/]payload\.js/;
const FRAMEWORK =
	/node_modules[\\/](svelte|@sveltejs[\\/]kit(?![\\/]src[\\/]runtime[\\/]client[\\/]entry\.js)|devalue|esm-env|clsx|@sveltejs[\\/]acorn-typescript)[\\/]/;
/**
 * Lo que usan casi todas las rutas: carcasa, componentes base y dominio común. La tabla y el
 * panel lateral van aparte, con las pantallas que los usan (medido en la fase 7: separar todo
 * por pantalla sale peor; juntarlo todo engorda Aprobaciones, que no usa ninguno de los dos).
 */
const SHELL =
	/src[\\/]lib[\\/](components[\\/](shell[\\/]|ui[\\/](?!DataTable|Drawer))|nav\.ts|i18n[\\/]|domain[\\/](dates|campaign)\.ts)/;

const dev = process.argv.includes('dev');

// Con almacenamiento S3 las imágenes y las subidas van directas al proveedor (URL firmadas).
const storageOrigin =
	process.env.STORAGE_PROVIDER === 's3' && process.env.S3_ENDPOINT
		? (new URL(process.env.S3_ENDPOINT).origin as `https://${string}.${string}`)
		: null;

const storageSrc = storageOrigin ? [storageOrigin] : [];

// ADAPTER=node genera un servidor Node autónomo para el VPS (fase 8); por defecto, Vercel.
const adapter =
	process.env.ADAPTER === 'node'
		? adapterNode({ out: 'build' })
		: adapterVercel({ runtime: 'nodejs22.x', regions: ['fra1'] });

export default defineConfig(({ mode }) => ({
	plugins: [
		tailwindcss(),
		sveltekit({
			preprocess: vitePreprocess(),
			adapter,
			csp: {
				mode: 'nonce',
				directives: {
					'default-src': ['self'],
					'script-src': ['self'],
					// En desarrollo Vite inyecta los estilos con JavaScript; en producción son ficheros.
					'style-src': dev ? ['self', 'unsafe-inline'] : ['self'],

					// Solo el estilo fijo del anunciador de rutas de SvelteKit (#svelte-announcer), por su hash.
					// Si cambia con una versión de SvelteKit, app.css lo oculta igualmente.
					'style-src-attr': dev
						? ['unsafe-inline']
						: ['unsafe-hashes', 'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo='],
					'img-src': ['self', 'data:', 'blob:', ...storageSrc],
					'font-src': ['self'],
					'connect-src': ['self', ...storageSrc],
					'manifest-src': ['self'],
					'worker-src': ['self'],
					'frame-src': ['none'],
					'frame-ancestors': ['none'],
					'form-action': ['self'],
					'base-uri': ['self'],
					'object-src': ['none']
				}
			},
			// Comprueba cada 5 min si hay versión nueva para ofrecer «Actualizar».
			version: { pollInterval: 300_000 },
			alias: { $lib: 'src/lib', $components: 'src/lib/components' }
		})
	],
	// Solo en el navegador: en el servidor, juntar el marco adelanta la lectura de las variables de
	// entorno a antes de que SvelteKit las cargue, y llegan vacías.
	environments: {
		client: {
			build: {
				rolldownOptions: {
					output: {
						// Un solo fichero para los iconos de la carcasa (navegación, barra superior, avisos):
						// decenas de módulos diminutos pesan más por separado. Los de cada pantalla van con ella,
						// para que una pantalla nueva no engorde las demás.
						// El marco (Svelte, SvelteKit) y la carcasa en pocos ficheros: menos peticiones en
						// la primera carga (9.2) y mejor compresión que decenas de trozos de 1 KB.
						codeSplitting: {
							groups: [
								{ name: 'arranque', test: BOOT_DATA, priority: 40 },
								{ name: 'marco', test: FRAMEWORK, priority: 30 },
								{ name: 'iconos', test: SHELL_ICONS, priority: 20 },
								{ name: 'carcasa', test: SHELL, priority: 10 }
							]
						}
					}
				}
			}
		}
	},
	server: { port: 5173, strictPort: true },
	preview: { port: 4173, strictPort: true },
	test: {
		environment: 'node',
		env: { ...loadEnv(mode, process.cwd(), ''), MAIL_OUTBOX_DIR: 'test-results/mail' },
		projects: [
			{
				extends: true,
				test: { name: 'unit', include: ['tests/unit/**/*.test.ts'] }
			},

			{
				extends: true,
				test: {
					name: 'integration',
					include: ['tests/integration/**/*.test.ts'],
					fileParallelism: false
				}
			}
		]
	}
}));
