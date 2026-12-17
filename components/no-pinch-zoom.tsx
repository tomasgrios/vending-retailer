"use client";

import { useEffect } from "react";

/**
 * En la app INSTALADA se bloquea el zoom con dos dedos: ahí la pantalla se comporta como una app y el
 * pellizco solo descuadra el diseño. En el navegador común no se toca (el zoom ayuda a quien ve poco).
 * Complementa a las clases de touch-action de <html>, que cubren Android; esto cubre iOS.
 */
export function NoPinchZoom() {
    useEffect(() => {
        const standalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            (navigator as Navigator & { standalone?: boolean }).standalone === true;
        if (!standalone) return;

        const stop = (e: Event) => e.preventDefault();
        const onTouchMove = (e: TouchEvent) => {
            if (e.touches.length > 1) e.preventDefault();
        };

        // iOS dispara "gesture*" al pellizcar; el resto de los navegadores, touchmove con 2 dedos
        document.addEventListener("gesturestart", stop);
        document.addEventListener("gesturechange", stop);
        document.addEventListener("touchmove", onTouchMove, { passive: false });
        return () => {
            document.removeEventListener("gesturestart", stop);
            document.removeEventListener("gesturechange", stop);
            document.removeEventListener("touchmove", onTouchMove);
        };
    }, []);

    return null;
}
