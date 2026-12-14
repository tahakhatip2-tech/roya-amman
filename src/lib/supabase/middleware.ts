import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabasePublicEnv } from "./env";
import { createSupabaseFetch } from "./fetch";

const PROTECTED_PREFIXES = ["/account", "/manage", "/worker"] as const;

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function safeNextPath(next: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return null;
  }
  if (next.startsWith("/worker") || next.startsWith("/staff") || next.startsWith("/auth")) {
    return null;
  }
  return next;
}

function withSessionCookies(response: NextResponse, target: NextResponse): NextResponse {
  for (const cookie of response.cookies.getAll()) {
    const { name, value, ...options } = cookie;
    target.cookies.set(name, value, options);
  }
  return target;
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = getSupabasePublicEnv();

  const supabase = createServerClient(url, key, {
    global: { fetch: createSupabaseFetch(key) },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;

  if (!user && pathname.startsWith("/worker")) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/staff/login";
    redirectUrl.search = "";
    redirectUrl.searchParams.set("next", `${pathname}${search}`);
    return withSessionCookies(response, NextResponse.redirect(redirectUrl));
  }

  if (!user && isProtectedPath(pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/auth";
    redirectUrl.search = "";
    redirectUrl.searchParams.set("next", `${pathname}${search}`);
    return withSessionCookies(response, NextResponse.redirect(redirectUrl));
  }

  if (user && (pathname === "/auth" || pathname === "/staff/login")) {
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    const role = roleRow?.role;
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.search = "";
    if (role === "employee") {
      redirectUrl.pathname = "/worker";
    } else if (role) {
      const requested = safeNextPath(request.nextUrl.searchParams.get("next"));
      if (requested) {
        const target = new URL(requested, request.url);
        redirectUrl.pathname = target.pathname;
        redirectUrl.search = target.search;
      } else {
        redirectUrl.pathname = "/manage";
        redirectUrl.searchParams.set("section", "employees");
      }
    } else {
      redirectUrl.pathname = "/news";
    }
    return withSessionCookies(response, NextResponse.redirect(redirectUrl));
  }

  return response;
}
