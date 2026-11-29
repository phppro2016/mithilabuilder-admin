import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export default async function DashboardPage() {
  const supabase = createSupabaseAdminClient();

  let usersCount = 0;
  let productsCount = 0;
  let categoriesCount = 0;
  let ordersCount = 0;
  let propertiesCount = 0;
  let error: string | null = null;

  try {
    const [
      usersResult,
      productsResult,
      categoriesResult,
      ordersResult,
      propertiesResult,
    ] = await Promise.all([
      supabase.from("users").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("categories").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("properties").select("id", { count: "exact", head: true }),
    ]);

    if (usersResult.error) throw usersResult.error;
    if (productsResult.error) throw productsResult.error;
    if (categoriesResult.error) throw categoriesResult.error;
    if (ordersResult.error) throw ordersResult.error;
    if (propertiesResult.error) throw propertiesResult.error;

    usersCount = usersResult.count || 0;
    productsCount = productsResult.count || 0;
    categoriesCount = categoriesResult.count || 0;
    ordersCount = ordersResult.count || 0;
    propertiesCount = propertiesResult.count || 0;
  } catch (err) {
    error = err instanceof Error ? err.message : "Failed to load dashboard stats";
  }

  return (
    <main className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Welcome to the admin dashboard.
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group relative overflow-hidden rounded-2xl border border-red-100 bg-gradient-to-br from-red-50 to-orange-50 p-6 shadow-sm transition-shadow hover:shadow-md dark:border-red-900/50 dark:from-red-950/50 dark:to-orange-950/50">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-red-700 dark:text-red-300">Users</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-200/60 text-red-700 dark:bg-red-800/40 dark:text-red-300">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-3.5a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0z" /></svg>
            </div>
          </div>
          <h2 className="mt-4 text-4xl font-bold text-red-900 dark:text-red-100">{usersCount}</h2>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 to-amber-50 p-6 shadow-sm transition-shadow hover:shadow-md dark:border-orange-900/50 dark:from-orange-950/50 dark:to-amber-950/50">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-orange-700 dark:text-orange-300">Categories</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-200/60 text-orange-700 dark:bg-orange-800/40 dark:text-orange-300">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
            </div>
          </div>
          <h2 className="mt-4 text-4xl font-bold text-orange-900 dark:text-orange-100">{categoriesCount}</h2>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-red-50 p-6 shadow-sm transition-shadow hover:shadow-md dark:border-rose-900/50 dark:from-rose-950/50 dark:to-red-950/50">
          <div className="flex items-center justify-between">
             <p className="text-sm font-medium text-rose-700 dark:text-rose-300">Properties</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-200/60 text-rose-700 dark:bg-rose-800/40 dark:text-rose-300">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
            </div>
          </div>
          <h2 className="mt-4 text-4xl font-bold text-rose-900 dark:text-rose-100">{propertiesCount}</h2>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-sm transition-shadow hover:shadow-md dark:border-amber-900/50 dark:from-amber-950/50 dark:to-orange-950/50">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-amber-700 dark:text-amber-300">Orders</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-200/60 text-amber-700 dark:bg-amber-800/40 dark:text-amber-300">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            </div>
          </div>
          <h2 className="mt-4 text-4xl font-bold text-amber-900 dark:text-amber-100">{ordersCount}</h2>
        </div>
      </div>
    </main>
  );
}