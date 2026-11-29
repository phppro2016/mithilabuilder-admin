"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";

interface Property {
  id: string;
  title: string;
  description?: string;
  price: number;
  type: string;
  bedrooms: number;
  bathrooms: number;
  area_sqft?: number;
  address: string;
  city: string;
  latitude?: number;
  longitude?: number;
  images: string[];
  is_featured: boolean;
  is_sold: boolean;
  created_at?: string;
}

interface Category {
  id: string;
  name: string;
}

interface PropertyDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function PropertyDetailsPage({
  params,
}: PropertyDetailsPageProps) {
  const [property, setProperty] = useState<Property | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: 0,
    type: "",
    bedrooms: 1,
    bathrooms: 1,
    area_sqft: "",
    address: "",
    city: "",
    latitude: "",
    longitude: "",
    images: [] as string[],
    is_featured: false,
    is_sold: false,
    category_id: "",
  });

  useEffect(() => {
    const init = async () => {
      const { id } = await params;
      await fetchProperty(id);
      await fetchCategories();
    };
    init();
  }, [params]);

  useEffect(() => {
    if (property && categories.length > 0 && !formData.category_id) {
      const matchingCategory = categories.find((c) => c.name === property.type);
      if (matchingCategory) {
        setFormData((prev) => ({ ...prev, category_id: matchingCategory.id }));
      }
    }
  }, [categories, property]);

  const fetchProperty = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/properties/${id}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to fetch property");
      }
      const data = await res.json();
      const p = data.property;
      setProperty(p);
      setFormData({
        title: p.title,
        description: p.description || "",
        price: p.price,
        type: p.type,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        area_sqft: p.area_sqft?.toString() || "",
        address: p.address,
        city: p.city,
        latitude: p.latitude?.toString() || "",
        longitude: p.longitude?.toString() || "",
        images: p.images,
        is_featured: p.is_featured,
        is_sold: p.is_sold,
        category_id: "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load property");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories");
      if (!res.ok) return;
      const data = await res.json();
      setCategories(data.categories || []);
    } catch {
      // ignore
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const { id } = await params;
      const selectedCategory = categories.find((c) => c.id === formData.category_id);

      const payload: Record<string, unknown> = {
        title: formData.title,
        description: formData.description || null,
        price: Number(formData.price),
        type: selectedCategory?.name || formData.type || "general",
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        area_sqft: formData.area_sqft ? Number(formData.area_sqft) : null,
        address: formData.address,
        city: formData.city,
        latitude: formData.latitude ? Number(formData.latitude) : null,
        longitude: formData.longitude ? Number(formData.longitude) : null,
        images: formData.images,
        is_featured: formData.is_featured,
        is_sold: formData.is_sold,
      };

      const res = await fetch(`/api/admin/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update property");
      }

      setSuccess("Property updated successfully");
      setEditing(false);
      const { id: propertyId } = await params;
      fetchProperty(propertyId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update property");
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload/product-image", {
        method: "POST",
        body,
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }
      const data = await res.json();
      setFormData({ ...formData, images: [data.url] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <main className="mx-auto max-w-7xl p-6">Loading property...</main>;
  }

  if (!property) {
    return (
      <main className="mx-auto max-w-7xl p-6">
        <p className="text-red-600">Property not found.</p>
        <Link href="/admin/properties" className="mt-4 inline-block text-orange-600 hover:underline">
          ← Back to Properties
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl p-6">
      <div className="mb-6">
        <Link href="/admin/properties" className="text-orange-600 hover:underline">
          ← Back to Properties
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Property Details</h1>
          <p className="mt-2 text-gray-600">{property.title}</p>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className="rounded-md bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
        >
          {editing ? "Cancel" : "Edit Property"}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
          {success}
        </div>
      )}

      {editing ? (
        <form onSubmit={handleSave} className="mt-6 rounded-xl border p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category / Type</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Price *</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value || "0") })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Bedrooms</label>
              <input
                type="number"
                min="0"
                value={formData.bedrooms}
                onChange={(e) => setFormData({ ...formData, bedrooms: parseInt(e.target.value || "1") })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Bathrooms</label>
              <input
                type="number"
                min="0"
                value={formData.bathrooms}
                onChange={(e) => setFormData({ ...formData, bathrooms: parseInt(e.target.value || "1") })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Area (sqft)</label>
              <input
                type="number"
                min="0"
                value={formData.area_sqft}
                onChange={(e) => setFormData({ ...formData, area_sqft: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Latitude</label>
              <input
                type="number"
                step="any"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Longitude</label>
              <input
                type="number"
                step="any"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
               <label className="block text-sm font-medium text-gray-700">Property Image</label>
               <input
                 ref={fileInputRef}
                 type="file"
                 accept="image/png,image/jpeg,image/webp,image/svg+xml"
                 onChange={handleImageChange}
                 className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
               />
               {uploading && <p className="mt-1 text-sm text-gray-500">Uploading...</p>}
               {formData.images.length > 0 && (
                 <div className="mt-2">
                   <img src={formData.images[0]} alt="Property preview" className="h-16 w-16 rounded object-cover" />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, images: [] })}
                    className="mt-1 block text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                 </div>
               )}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="is_featured"
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <label htmlFor="is_featured" className="text-sm font-medium text-gray-700">
                Featured property
              </label>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="is_sold"
                type="checkbox"
                checked={formData.is_sold}
                onChange={(e) => setFormData({ ...formData, is_sold: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <label htmlFor="is_sold" className="text-sm font-medium text-gray-700">
                Sold
              </label>
            </div>
          </div>
          <div className="mt-6 flex gap-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-md bg-orange-600 px-4 py-2 text-white hover:bg-orange-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 rounded-xl border p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-gray-500">Title</p>
              <p className="mt-1 text-gray-900">{property.title}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Type</p>
              <p className="mt-1 text-gray-900">{property.type}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Price</p>
              <p className="mt-1 text-gray-900">${property.price.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Bedrooms / Bathrooms</p>
              <p className="mt-1 text-gray-900">{property.bedrooms} / {property.bathrooms}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Area</p>
              <p className="mt-1 text-gray-900">{property.area_sqft ? `${property.area_sqft} sqft` : "—"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Address</p>
              <p className="mt-1 text-gray-900">{property.address || "—"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">City</p>
              <p className="mt-1 text-gray-900">{property.city || "—"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Location</p>
              <p className="mt-1 text-gray-900">
                {property.latitude !== undefined && property.longitude !== undefined
                  ? `${property.latitude}, ${property.longitude}`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Featured</p>
              <p className="mt-1 text-gray-900">{property.is_featured ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Sold</p>
              <p className="mt-1 text-gray-900">{property.is_sold ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Image</p>
              <div className="mt-1">
                {property.images && property.images.length > 0 ? (
                  <img src={property.images[0]} alt={property.title} className="h-16 w-16 rounded object-cover" />
                ) : (
                  <p className="text-gray-500">No image</p>
                )}
              </div>
            </div>
            <div className="sm:col-span-2">
              <p className="text-sm font-medium text-gray-500">Description</p>
              <p className="mt-1 text-gray-900">{property.description || "—"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Created</p>
              <p className="mt-1 text-gray-900">
                {property.created_at ? new Date(property.created_at).toLocaleString() : "—"}
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
