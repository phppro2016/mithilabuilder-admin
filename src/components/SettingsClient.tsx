"use client";

import { useState, useEffect } from "react";
import { applyTheme, getStoredTheme, getSystemTheme, type Theme } from "@/components/ThemeProvider";

type SettingField = {
  key: string;
  label: string;
  description?: string;
  type: "text" | "toggle" | "select";
  value?: string;
};

export default function SettingsClient({ settings }: { settings: readonly SettingField[] }) {
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme() ?? getSystemTheme());
  const [formValues, setFormValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const item of settings) {
      initial[item.key] = item.value ?? "";
    }
    return initial;
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const handleThemeToggle = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const handleChange = (key: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
  };

  return (
    <main className="p-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Manage your admin account and application settings.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-orange-400">Appearance</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Customize how the admin panel looks.
            </p>
          </div>
          <div className="flex items-center justify-between px-6 py-5">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">Dark Mode</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Use dark theme across the admin panel
              </p>
            </div>
            <button
              type="button"
              onClick={handleThemeToggle}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
                theme === "dark" ? "bg-orange-600" : "bg-slate-200"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  theme === "dark" ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-orange-400">Application</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Configure general application behavior.
            </p>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {settings.map((item) => (
              <div
                key={item.key}
                className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="sm:max-w-sm">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{item.label}</p>
                  {item.description && (
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{item.description}</p>
                  )}
                </div>

                {item.type === "text" && (
                  <input
                    type="text"
                    value={formValues[item.key] ?? ""}
                    onChange={(e) => handleChange(item.key, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-orange-400 sm:w-64"
                  />
                )}

                {item.type === "toggle" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleChange(
                        item.key,
                        formValues[item.key] === "enabled" ? "disabled" : "enabled"
                      )
                    }
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
                      formValues[item.key] === "enabled" ? "bg-orange-600" : "bg-slate-200 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                        formValues[item.key] === "enabled"
                          ? "translate-x-6"
                          : "translate-x-1"
                      }`}
                    />
                  </button>
                )}

                {item.type === "select" && (
                  <select
                    value={formValues[item.key] ?? ""}
                    onChange={(e) => handleChange(item.key, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-orange-400 sm:w-64"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                  </select>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:bg-orange-500 dark:hover:bg-orange-400 dark:focus:ring-offset-slate-900"
          >
            Save Changes
          </button>

          {saved && (
            <span className="text-sm font-medium text-orange-600 dark:text-orange-400">Settings saved.</span>
          )}
        </div>
      </form>
    </main>
  );
}
