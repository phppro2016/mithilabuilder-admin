import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      {
        error: "Supabase is not configured.",
        message:
          "Set SUPABASE_URL and SUPABASE_ANON_KEY in .env, then restart the development server.",
      },
      { status: 503 }
    );
  }

  const response = NextResponse.next();
  const cookieStore = await cookies();

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          const all = cookieStore.getAll();
          // console.log("[proxy] Cookies:", all.map((c) => c.name));
          return all;
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set({ name, value, ...options });
            response.cookies.set({ name, value, ...options });
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAdminPage = request.nextUrl.pathname.startsWith("/admin/dashboard");

  if (isAdminPage) {
    if (!user) {
      // console.log("[proxy] No user, redirecting to /login");
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    const debugInfo = {
      userId: user.id,
      profile,
      profileError: profileError ? { message: profileError.message, code: profileError.code, details: profileError.details, hint: profileError.hint } : null,
    };
    
    // console.log("[proxy] Admin check:", debugInfo);

    // TEMPORARY: Allow access to test dashboard rendering
    // TODO: Remove this after debugging
    // console.log("[proxy] TEMPORARY: Bypassing admin check for debugging");
    
    // if (profileError || !profile?.is_admin) {
    //   console.log("[proxy] Not admin, redirecting to /");
    //   return NextResponse.redirect(new URL("/", request.url));
    // }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
