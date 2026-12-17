/*
Nombre propio de la cookie de sesión. Las cookies NO se aíslan por puerto: el dashboard
operativo (localhost:3000) y este portal (localhost:3002) comparten host, y con el nombre
por defecto de Auth.js (`authjs.session-token`) se pisaban la sesión entre sí (cada una
tiene un AUTH_SECRET distinto), lo que obligaba a volver a entrar con Google todo el tiempo.

En producción, con AUTH_URL en https, la cookie pasa a ser `Secure` (prefijo __Secure-).
*/
export const SECURE_COOKIES = (process.env.AUTH_URL ?? "").startsWith("https://");

const prefix = SECURE_COOKIES ? "__Secure-" : "";

export const SESSION_COOKIE = `${prefix}vending-retailer.session-token`;

const options = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: SECURE_COOKIES,
};

/** Todas las cookies que usa Auth.js, con nombre propio de este portal. */
export const AUTH_COOKIES = {
    sessionToken: { name: SESSION_COOKIE, options },
    callbackUrl: { name: `${prefix}vending-retailer.callback-url`, options },
    csrfToken: {
        // __Host- exige Secure y path=/ : solo se usa cuando la cookie es segura
        name: `${SECURE_COOKIES ? "__Host-" : ""}vending-retailer.csrf-token`,
        options,
    },
    pkceCodeVerifier: {
        name: `${prefix}vending-retailer.pkce.code_verifier`,
        options: { ...options, maxAge: 60 * 15 },
    },
    state: {
        name: `${prefix}vending-retailer.state`,
        options: { ...options, maxAge: 60 * 15 },
    },
    nonce: { name: `${prefix}vending-retailer.nonce`, options },
};
