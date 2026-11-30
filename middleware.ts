import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (cookies) => {
          cookies.forEach(({ name, value, options }) => {
            res.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const path = req.nextUrl.pathname;

  const isAdminRoute = path.startsWith("/admin");
  const isProtectedApi = path.startsWith("/api/admin");

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const user = session?.user;

  if (!user && isProtectedApi) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!user && isAdminRoute) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (!user) return res;

  // get role
  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role ?? "student";

  // block admin pages
  if (role !== "admin" && isAdminRoute) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // block admin APIs
  if (role !== "admin" && isProtectedApi) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
