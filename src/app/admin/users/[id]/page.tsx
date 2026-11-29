"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";

interface UserProfile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  is_admin: boolean;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
}

interface UserDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function UserDetailPage({ params }: UserDetailPageProps) {
  const [id, setId] = useState<string>("");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({ password: "", confirmPassword: "" });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    email: "",
    first_name: "",
    last_name: "",
    is_admin: false,
    avatar_url: "",
  });

  const fetchUser = async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        credentials: "include",
      });
      const text = await res.text();
      let data: Record<string, unknown> = {};
      if (text) {
        try {
          data = JSON.parse(text) as Record<string, unknown>;
        } catch {
          throw new Error("Invalid response from server");
        }
      }
      if (!res.ok) {
        throw new Error((data.error as string) || "Failed to fetch user");
      }
      const u = data.user as UserProfile | undefined;
      if (!u) {
        throw new Error("User not found");
      }
      setUser(u);
      setFormData({
        email: u.email,
        first_name: u.first_name || "",
        last_name: u.last_name || "",
        is_admin: u.is_admin,
        avatar_url: u.avatar_url || "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const resolveParams = async () => {
      try {
        const resolved = await Promise.resolve(params);
        const userId = resolved?.id;
        if (!userId) {
          setError("Invalid user ID");
          setLoading(false);
          return;
        }
        setId(userId);
        await fetchUser(userId);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to resolve route params");
        setLoading(false);
      }
    };
    resolveParams();
  }, [params]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update user");
      }

      setSuccess("User updated successfully");
      setEditing(false);
      fetchUser(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (passwordData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (passwordData.password !== passwordData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordData.password }),
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to change password");
      }

      setSuccess("Password changed successfully");
      setPasswordData({ password: "", confirmPassword: "" });
      setChangingPassword(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to change password");
      setChangingPassword(false);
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
      const res = await fetch("/api/admin/upload/user-avatar", {
        method: "POST",
        body,
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }
      const data = await res.json();
      setFormData({ ...formData, avatar_url: data.url });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <main className="p-6">
        <h1 className="text-3xl font-bold">User Details</h1>
        <p className="mt-2 text-gray-600">Loading...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="p-6">
        <h1 className="text-3xl font-bold">User Details</h1>
        <div className="mt-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
          {error || "User not found"}
        </div>
        <pre className="mt-4 overflow-x-auto rounded-md bg-gray-50 p-4 text-xs text-gray-700">
          {error ? JSON.stringify({ error }, null, 2) : "No additional details"}
        </pre>
        <Link href="/admin/users" className="mt-4 inline-block text-orange-600 hover:underline">
          ← Back to Users
        </Link>
      </main>
    );
  }

  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ") || "—";

  return (
    <main className="p-6">
      <div className="mb-6">
        <Link href="/admin/users" className="text-orange-600 hover:underline">
          ← Back to Users
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">User Details</h1>
          <p className="mt-2 text-gray-600">{fullName}</p>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className="rounded-md bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
        >
          {editing ? "Cancel" : "Edit User"}
        </button>
        <button
          onClick={() => setChangingPassword(!changingPassword)}
          className="rounded-md border border-orange-600 px-4 py-2 text-orange-600 hover:bg-orange-50"
        >
          {changingPassword ? "Cancel Password Change" : "Change Password"}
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
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">First Name</label>
              <input
                type="text"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Last Name</label>
              <input
                type="text"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">User Image</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleImageChange}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
              {uploading && <p className="mt-1 text-sm text-gray-500">Uploading...</p>}
              {formData.avatar_url && (
                <div className="mt-2">
                  <img src={formData.avatar_url} alt="Avatar preview" className="h-16 w-16 rounded-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, avatar_url: "" })}
                    className="mt-1 text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="is_admin"
                type="checkbox"
                checked={formData.is_admin}
                onChange={(e) => setFormData({ ...formData, is_admin: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <label htmlFor="is_admin" className="text-sm font-medium text-gray-700">
                Admin user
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
          <div className="flex items-start gap-6">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={fullName}
                className="h-24 w-24 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-200 text-2xl text-gray-500">
                {fullName !== "—"
                  ? fullName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)
                  : "?"}
              </div>
            )}

            <div className="flex-1">
              <h2 className="text-2xl font-bold">{fullName}</h2>
              <p className="mt-1 text-gray-600">{user.email}</p>
              <span
                className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                  user.is_admin
                    ? "bg-orange-100 text-orange-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {user.is_admin ? "Admin" : "User"}
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-gray-500">User ID</p>
              <p className="mt-1 text-sm text-gray-900">{user.id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Email</p>
              <p className="mt-1 text-sm text-gray-900">{user.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">First Name</p>
              <p className="mt-1 text-sm text-gray-900">{user.first_name || "—"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Last Name</p>
              <p className="mt-1 text-sm text-gray-900">{user.last_name || "—"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Role</p>
              <p className="mt-1 text-sm text-gray-900">{user.is_admin ? "Admin" : "User"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Joined</p>
              <p className="mt-1 text-sm text-gray-900">
                {user.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}
              </p>
            </div>
          </div>
        </div>
      )}

      {changingPassword ? (
        <form onSubmit={handleChangePassword} className="mt-6 rounded-xl border p-6">
          <h3 className="text-lg font-semibold">Change Password</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">New Password</label>
              <input
                type="password"
                value={passwordData.password}
                onChange={(e) => setPasswordData({ ...passwordData, password: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                required
              />
            </div>
          </div>
          <div className="mt-6 flex gap-2">
            <button
              type="submit"
              disabled={changingPassword}
              className="rounded-md bg-orange-600 px-4 py-2 text-white hover:bg-orange-700 disabled:opacity-50"
            >
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
            <button
              type="button"
              onClick={() => setChangingPassword(false)}
              className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </main>
  );
}
