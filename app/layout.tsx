import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { SessionProvider } from "next-auth/react";

import { ThemeProvider } from "@/components/providers/theme";
import { Toaster } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
    title: "Vending · Portal de retailers",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="es-AR"
            className={cn("h-full antialiased font-sans", inter.variable, geistMono.variable)}
            suppressHydrationWarning
        >
            <body className="flex min-h-full flex-col">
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
