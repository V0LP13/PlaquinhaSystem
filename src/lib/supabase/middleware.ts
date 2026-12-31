import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function getSupabaseEnv() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

function hasSupabaseAuthCookie(request: NextRequest) {
  const all = request.cookies.getAll();
  for (let i = 0; i < all.length; i++) {
    const name = all[i].name;
    if (name.startsWith("sb-") && name.includes("-auth-token")) return true;
  }
  return false;
}

function copyCookies(from: NextResponse, to: NextResponse) {
  const cookies = from.cookies.getAll();
  for (let i = 0; i < cookies.length; i++) {
    to.cookies.set(cookies[i]);
  }
  return to;
}

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Fast path: public routes that never need auth work.
  const isPublicRedirect =
    pathname === "/r" ||
    pathname.startsWith("/r/") ||
    pathname === "/n" ||
    pathname.startsWith("/n/");
  const isAuthCallback = pathname.startsWith("/auth/");
  const isApiPublic = pathname === "/api/health";
  const isStatic =
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$/.test(pathname);

  if (isStatic || isPublicRedirect || isAuthCallback || isApiPublic) {
    return NextResponse.next({ request });
  }

  const { url, key } = getSupabaseEnv();
  // Sem config, deixa passar (a p?gina mostrar? o erro de configura??o).
  if (!url || !key) {
    return NextResponse.next({ request });
  }

  const isLogin = pathname === "/login";
  const hasAuthCookie = hasSupabaseAuthCookie(request);

  // Sem cookie de sess?o: n?o h? usu?rio autenticado para validar/refresh.
  // Evita chamada de rede ao Supabase em cada request an?nimo.
  if (!hasAuthCookie) {
    if (!isLogin) {
      const loginUrl = request.nextUrl.clone();
      const next = pathname + (request.nextUrl.search || "");
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("next", next);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (let i = 0; i < cookiesToSet.length; i++) {
          const { name, value } = cookiesToSet[i];
          request.cookies.set(name, value);
        }
        supabaseResponse = NextResponse.next({ request });
        for (let i = 0; i < cookiesToSet.length; i++) {
          const { name, value, options } = cookiesToSet[i];
          supabaseResponse.cookies.set(name, value, options);
        }
      },
    },
  });

  // Importante: n?o usar getSession() aqui; getUser() valida o token.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isAllowedAdmin = !adminEmail || user?.email?.toLowerCase() === adminEmail;

  if (!user && !isLogin) {
    const loginUrl = request.nextUrl.clone();
    const next = pathname + (request.nextUrl.search || "");
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", next);
    return copyCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  if (user && !isAllowedAdmin) {
    // Usu?rio autenticado mas n?o autorizado: for?a sa?da.
    await supabase.auth.signOut();
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("error", "unauthorized");
    return copyCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  if (user && isLogin) {
    const destUrl = request.nextUrl.clone();
    const next = request.nextUrl.searchParams.get("next");
    destUrl.pathname = next && next.startsWith("/") ? next : "/dashboard";
    destUrl.search = "";
    return copyCookies(supabaseResponse, NextResponse.redirect(destUrl));
  }

  // Raiz vai para dashboard (ou login pelo guard acima)
  if (user && pathname === "/") {
    const destUrl = request.nextUrl.clone();
    destUrl.pathname = "/dashboard";
    return copyCookies(supabaseResponse, NextResponse.redirect(destUrl));
  }

  return supabaseResponse;
}
