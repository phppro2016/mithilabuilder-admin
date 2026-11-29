import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Category } from "@/types/category";
import Link from "next/link";

interface CategoryDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function CategoryDetailsPage({
  params,
}: CategoryDetailsPageProps) {
  const { id } = await params;
  const supabase = createSupabaseAdminClient();

  let category: Category | null = null;
  let error: string | null = null;

  try {
    const { data, error: fetchError } = await supabase
      .from("categories")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError) throw fetchError;
    category = data;
  } catch (err) {
    error = err instanceof Error ? err.message : "Failed to load category";
  }

  if (error || !category) {
    return (
      <main className="p-6">
        <h1 className="text-3xl font-bold">Category Details</h1>
        <div className="mt-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
          {error || "Category not found"}
        </div>
        <Link href="/admin/categories" className="mt-4 inline-block text-orange-600 hover:underline">
          ← Back to Categories
        </Link>
      </main>
    );
  }

  return (
    <main className="p-6">
      <div className="mb-6">
        <Link href="/admin/categories" className="text-orange-600 hover:underline">
          ← Back to Categories
        </Link>
      </div>

      <div className="rounded-xl border">
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              {category.icon && (
                <img src={category.icon} alt={category.name} className="h-16 w-16 rounded-lg object-cover" />
              )}
              <div>
                <h1 className="text-2xl font-bold">{category.name}</h1>
                <p className="mt-1 text-gray-600">/{category.slug}</p>
                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                    category.status === "active"
                      ? "bg-red-100 text-red-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {category.status === "active" ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
            <Link
              href={`/admin/categories/${category.id}/edit`}
              className="rounded-md bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
            >
              Edit
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-gray-500">Category ID</p>
              <p className="mt-1 text-sm text-gray-900">{category.id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Name</p>
              <p className="mt-1 text-sm text-gray-900">{category.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Slug</p>
              <p className="mt-1 text-sm text-gray-900">/{category.slug}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Icon</p>
              {category.icon ? (
                <img src={category.icon} alt={category.name} className="mt-1 h-10 w-10 rounded object-cover" />
              ) : (
                <p className="mt-1 text-sm text-gray-900">—</p>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Sort Order</p>
              <p className="mt-1 text-sm text-gray-900">{category.sort_order ?? 0}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-sm font-medium text-gray-500">Description</p>
              <p className="mt-1 text-sm text-gray-900">{category.description || "—"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <p className="mt-1 text-sm text-gray-900">{category.status}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Created</p>
              <p className="mt-1 text-sm text-gray-900">
                {category.created_at ? new Date(category.created_at).toLocaleDateString() : "—"}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Last Updated</p>
              <p className="mt-1 text-sm text-gray-900">
                {category.updated_at ? new Date(category.updated_at).toLocaleDateString() : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
