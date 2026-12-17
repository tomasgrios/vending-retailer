// "use client";

// import * as React from "react";
// import { ThemeProvider as NextThemesProvider } from "next-themes";

// export function ThemeProvider({
//     children,
//     ...props
// }: React.ComponentProps<typeof NextThemesProvider>) {
//     return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
// }

"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

export function ThemeProvider({
    children,
    ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
    return (
        <NextThemesProvider {...props}>
            <ThemeHotkey />
            {children}
        </NextThemesProvider>
    );
}

// Función auxiliar para detectar si el usuario está escribiendo en un campo de texto
function isTypingTarget(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) {
        return false;
    }

    return (
        target.isContentEditable ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT"
    );
}

// Componente que maneja el listener del teclado
function ThemeHotkey() {
    const { resolvedTheme, setTheme } = useTheme();

    React.useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.defaultPrevented || event.repeat) {
                return;
            }

            // Ignorar si se usan combinaciones con Ctrl, Cmd o Alt
            if (event.metaKey || event.ctrlKey || event.altKey) {
                return;
            }

            // Solo reaccionar a la tecla "d" (o "D")
            if (event.key.toLowerCase() !== "d") {
                return;
            }

            // No activar si el usuario está tipeando en un input
            if (isTypingTarget(event.target)) {
                return;
            }

            // Alternar entre temas
            setTheme(resolvedTheme === "dark" ? "light" : "dark");
        }

        window.addEventListener("keydown", onKeyDown);

        return () => {
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [resolvedTheme, setTheme]);

    return null;
}
