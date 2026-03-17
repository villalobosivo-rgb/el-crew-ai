export { proxy as middleware } from "@/proxy";

// Next.js 16 no permite re-exportar config desde otro módulo — debe definirse acá
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
