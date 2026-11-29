import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value;
          },
          set(name: string, value: string, options: Record<string, unknown>) {
            request.cookies.set({ name, value, ...options });
          },
          remove(name: string, options: Record<string, unknown>) {
            request.cookies.delete(name);
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.log("[orders] No user found in request cookies");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[orders] Authenticated user:", user.id);

    const adminSupabase = createSupabaseAdminClient();

    const { data: orders, error: ordersError } = await adminSupabase
      .from("orders")
      .select("*,users(*),addresses(*),order_items(*)")
      .order("created_at", { ascending: false });

    console.log("[orders] Raw query result:", { ordersCount: orders?.length, error: ordersError });

    if (ordersError) {
      console.error("[orders] Fetch error:", ordersError);
      return NextResponse.json({ error: ordersError.message }, { status: 500 });
    }

    return NextResponse.json({ orders: orders || [] });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
