import type { SubmitFunction } from '$app/forms';

/**
 * `use:enhance` que se queda en la vista actual. SvelteKit 3 va por defecto a la dirección de la
 * acción, y con `?/accion` eso pierde los filtros y la ficha abierta. Los formularios con su propia
 * función pasan `navigate: false` a `update` por lo mismo.
 */
export const stay: SubmitFunction =
	() =>
	async ({ update }) =>
		update({ navigate: false });

/**
 * `use:enhance` para formularios dentro de un panel o diálogo: si la acción va bien, cierra;
 * si falla, deja el panel abierto con los errores que devuelve la acción.
 */
export function closeOnSuccess(close: () => void, onSuccess?: () => void): SubmitFunction {
	return () =>
		async ({ result, update }) => {
			if (result.type === 'success' || result.type === 'redirect') {
				close();
				onSuccess?.();
			}
			await update({ reset: false, navigate: false });
		};
}
