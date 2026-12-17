import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { SessionProvider } from "next-auth/react";

import { NoPinchZoom } from "@/components/no-pinch-zoom";
import { ThemeProvider } from "@/components/providers/theme";
import { Toaster } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
    title: "Vending · Portal de retailers",
    icons: { icon: "/icon.svg", apple: "/pwa-icon/apple" },
    appleWebApp: { capable: true, title: "Mi negocio", statusBarStyle: "default" },
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="es-AR"
            className={cn(
                "h-full antialiased font-sans",
                // Instalada: sin zoom con dos dedos (el navegador común conserva el zoom)
                "[@media(display-mode:standalone)]:touch-pan-x [@media(display-mode:standalone)]:touch-pan-y",
                inter.variable,
                geistMono.variable,
            )}
            suppressHydrationWarning
        >
            <body className="flex min-h-full touch-manipulation flex-col">
                <NoPinchZoom />
                <SessionProvider>
                    <ThemeProvider
                        attribute="class"
                        defaultTheme="system"
                        enableSystem
                        disableTransitionOnChange
                    >
                        <main>{children}</main>
                        <Toaster />
                    </ThemeProvider>
                </SessionProvider>
            </body>
        </html>
    );
}
