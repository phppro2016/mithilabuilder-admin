"use client";

import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const logoUrl = "https://mithilabuilder.com/wp-content/uploads/2026/04/cropped-cropped-cropped-logo.png-e1777276775360-204x136.png";
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      // console.log("Login response:", data);

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      window.location.href = "/admin/dashboard";
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f1eb] p-5 dark:bg-slate-950 sm:p-8">
      <div className="pointer-events-none absolute -left-32 -top-36 h-[480px] w-[480px] rounded-full bg-amber-200/35 blur-3xl dark:bg-amber-800/10" />
      <div className="pointer-events-none absolute -bottom-48 -right-20 h-[520px] w-[520px] rounded-full bg-orange-200/30 blur-3xl dark:bg-orange-800/10" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_28px_90px_-36px_rgba(54,43,24,.3)] dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[1fr_.86fr]">
        <section className="relative hidden min-h-[600px] flex-col justify-between overflow-hidden bg-[#27251f] p-10 text-white md:flex">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(135deg, transparent 49%, rgba(226,177,91,.6) 49.2%, transparent 49.8%), linear-gradient(45deg, transparent 49%, rgba(226,177,91,.35) 49.2%, transparent 49.8%)", backgroundSize: "72px 72px" }} />
          <div className="relative flex items-center gap-3"><img src={logoUrl} alt="Mithila Builder" className="h-16 w-24 rounded-xl bg-white object-contain p-1" /><div><p className="font-semibold">Mithila Builder</p><p className="text-xs text-white/55">Construction · Architecture · Interiors</p></div></div>
          <div className="relative max-w-md"><div className="mb-5 h-1 w-12 rounded-full bg-amber-400" /><p className="text-xs font-semibold uppercase tracking-[.2em] text-amber-300">Built on trust</p><h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight">Building spaces.<br />Building futures.</h2><p className="mt-5 max-w-sm text-sm leading-6 text-white/65">Your operations workspace for customers, properties and services across Mithila Builder.</p></div>
          <p className="relative text-xs text-white/45">© 2026 Mithila Builder · Top Tower Buildcon Pvt. Ltd.</p>
        </section>
        <section className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
        <div className="mb-8 flex items-center gap-3 md:hidden"><img src={logoUrl} alt="Mithila Builder" className="h-12 w-[72px] object-contain" /><div><p className="font-bold text-slate-900 dark:text-white">Mithila Builder</p><p className="text-[10px] uppercase tracking-wider text-slate-500">Admin workspace</p></div></div>
        <div className="mb-7"><p className="text-xs font-semibold uppercase tracking-[.18em] text-amber-700 dark:text-amber-400">Secure access</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Welcome back</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in to manage your business workspace.</p></div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/50 dark:text-red-400">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="admin@example.com"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#a66b16] px-4 py-3.5 font-semibold text-white shadow-sm transition hover:bg-[#8e5910] focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50 dark:focus:ring-offset-slate-900"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          <Link href="/forgot-password" className="font-medium text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300">
            Forgot password?
          </Link>
        </p>

        <p className="mt-3 text-center text-sm text-slate-600 dark:text-slate-400">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300">
            Signup
          </Link>
        </p>
        </section>
      </div>
    </main>
  );
}
