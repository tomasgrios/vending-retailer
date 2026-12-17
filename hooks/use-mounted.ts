import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false en el servidor y en la hidratación; true una vez montado en el navegador.
 * Sirve para no pintar datos que solo el cliente conoce (ej. el tema elegido).
 */
export function useMounted() {
    return useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
}
