import { TriangleAlert } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";

import { handleGoogleLogin } from "./actions";
import { GoogleSignInButton } from "./components/GoogleSignInButton";

const ERROR_MESSAGES: Record<string, string> = {
    AccessDenied:
        "Este correo no está asociado a ningún retailer. Escribinos para que lo habilitemos.",
    RetailerInactive:
        "La cuenta de tu retailer no está activa en este momento. Contactá a tu ejecutivo de cuenta.",
    SessionExpired: "Tu sesión venció. Volvé a ingresar.",
    ServerError:
        "No pudimos verificar tu cuenta ahora. Probá de nuevo en unos minutos.",
    OAuthAccountNotLinked:
        "Este correo ya está vinculado a otro método de acceso.",
};

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<{ error?: string }>;
}) {
    const { error } = await searchParams;
    const message = error
        ? (ERROR_MESSAGES[error] ?? "No pudimos iniciar sesión. Probá de nuevo.")
        : null;

    return (
        <Card>
            <CardHeader className="text-center">
                <CardTitle className="text-xl">Portal de retailers</CardTitle>
                <CardDescription>
                    Ingresá con la cuenta de Google asociada a tu comercio
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {message && (
                    <Alert role="alert" className={cn(TONES.danger.badge)}>
                        <TriangleAlert />
                        <AlertDescription className={TONES.danger.text}>
                            {message}
                        </AlertDescription>
                    </Alert>
                )}

                <form action={handleGoogleLogin}>
                    <GoogleSignInButton />
                </form>
            </CardContent>
            <CardFooter className="justify-center text-center text-xs text-muted-foreground">
                Solo pueden ingresar las cuentas registradas por Vending para cada retailer.
            </CardFooter>
        </Card>
    );
}
