"use client";

import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useEffect } from "react";
import { LayoutDashboard, Users, Tags, House, Settings, LogOut, Menu, X, ExternalLink } from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Customers", icon: Users },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/properties", label: "Properties", icon: House },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const LOGO_URL = "https://mithilabuilder.com/wp-content/uploads/2026/04/cropped-cropped-cropped-logo.png-e1777276775360-204x136.png";

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createSupabaseBrowserClient();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const initial = { current: true };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      if (initial.current) {
        initial.current = false;
        return;
      }
      router.refresh();
    });

    return () => subscription.unsubscribe();
  }, [router, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/admin/dashboard") return pathname === "/admin/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-slate-900 dark:bg-slate-950 dark:text-slate-100 lg:flex">
      {menuOpen && <button aria-label="Close menu" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[88px] items-center gap-3 border-b border-slate-100 px-6 dark:border-slate-800">
          <img src={LOGO_URL} alt="Mithila Builder" className="h-14 w-[84px] object-contain" />
          <div className="min-w-0"><p className="truncate text-sm font-bold tracking-tight">Mithila Builder</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Admin workspace</p></div>
          <button onClick={() => setMenuOpen(false)} className="ml-auto rounded-lg p-2 text-slate-500 lg:hidden" aria-label="Close navigation"><X size={18} /></button>
        </div>
        <div className="px-5 pb-2 pt-7 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                <item.icon size={18} strokeWidth={1.8} />
                <span className={active ? "font-semibold" : ""}>{item.label}</span>
                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-600 dark:bg-amber-400" />
                )}
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <LogOut size={18} strokeWidth={1.8} /> Logout
          </button>
        </nav>
        <div className="m-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70"><div className="flex items-center gap-2 text-xs font-semibold"><span className="h-2 w-2 rounded-full bg-emerald-500" /> System online</div><p className="mt-2 text-[11px] leading-relaxed text-slate-500">Managing construction, property and customer operations.</p></div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-8">
          <div className="flex items-center gap-3"><button onClick={() => setMenuOpen(true)} aria-label="Open navigation" className="rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden"><Menu size={18} /></button><div><p className="text-xs text-slate-400">Mithila Builder <span className="px-1">/</span> Admin</p><p className="mt-0.5 text-sm font-semibold">{NAV_ITEMS.find(item => isActive(item.href))?.label ?? "Admin"}</p></div></div>
          <a href="https://mithilabuilder.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-amber-300 hover:text-amber-800 dark:border-slate-700 dark:text-slate-300"><span className="hidden sm:inline">Visit website</span><ExternalLink size={14} /></a>
        </header>
        <main className="min-h-[calc(100vh-72px)]">{children}</main>
      </div>
    </div>
  );
}
