import "next-auth";
import "next-auth/jwt";

/** Lo que devuelve el backend al iniciar sesión un retailer (POST /portal/auth/sync). */
export interface PortalLogin {
    id: string;
    name: string;
    email: string;
    logoUrl: string | null;
    currency: string;
    accessToken: string;
    /** "stocker" = repositor invitado; ausente = el comercio */
    role?: "stocker";
}

declare module "next-auth" {
    // Solo datos públicos del retailer: el token del backend NO viaja en la sesión
    // (el navegador la puede leer), queda en la cookie cifrada.
    interface Session {
        retailer: { id: string; name: string; logoUrl: string | null; role?: "stocker" };
    }
    interface User {
        portal?: PortalLogin;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        accessToken?: string;
        retailerId?: string;
        retailerName?: string;
        retailerLogo?: string | null;
        retailerRole?: "stocker";
    }
}
