"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";

/** El mapa usa WebGL: solo se carga en el navegador. */
export const LazyMap = dynamic(() => import("./base-map").then((m) => m.BaseMap), {
    ssr: false,
    loading: () => <Skeleton className="h-[60vh] w-full rounded-2xl" />,
});
