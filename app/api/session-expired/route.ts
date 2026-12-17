import { signOut } from "@/auth";

/**
 * Cierra la sesión y vuelve al login con el motivo. Lo usa el cliente del backend
 * cuando el token venció o el retailer fue dado de baja (así no queda en un bucle
 * entre /login y la página protegida).
 */
export async function GET(request: Request) {
    const reason = new URL(request.url).searchParams.get("reason");
    await signOut({
        redirectTo: `/login?error=${reason === "inactive" ? "RetailerInactive" : "SessionExpired"}`,
    });
}
