// Next 16: la convención `middleware` pasó a llamarse `proxy`.
// `auth` (NextAuth) decide el acceso con el callback `authorized` de auth.ts.
import { auth } from "@/auth";

export default auth;

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
