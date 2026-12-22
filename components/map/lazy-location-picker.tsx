"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";

/** El mapa usa WebGL: solo se carga en el navegador. */
export const LazyLocationPicker = dynamic(() => import("./location-picker").then((m) => m.LocationPicker), {
    ssr: false,
    loading: () => <Skeleton className="h-96 w-full rounded-2xl" />,
});
