import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#f4f1eb] p-6 dark:bg-slate-950">
      <img src="https://mithilabuilder.com/wp-content/uploads/2026/04/cropped-cropped-cropped-logo.png-e1777276775360-204x136.png" alt="Mithila Builder" className="h-24 w-36 object-contain" />
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Mithila Builder Admin</h1>

      <p className="text-slate-600 dark:text-slate-400">
        Welcome to your business administration workspace.
      </p>

      <div className="flex gap-4">
        <Link
          href="/login"
        className="rounded-lg bg-[#a66b16] px-5 py-3 text-white transition hover:bg-[#8e5910] focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
        >
          Login
        </Link>

        <Link
          href="/signup"
          className="rounded-lg border border-amber-300 px-5 py-3 text-amber-800 transition hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-900/30"
        >
          Signup
        </Link>
      </div>
    </main>
  );
}
