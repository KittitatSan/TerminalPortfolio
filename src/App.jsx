import { useEffect, useState } from "react";
import Terminal from "./components/Terminal";

export default function App() {
  const [isLight, setIsLight] = useState(() => {
    if (typeof window === "undefined") return false;
    const saved = window.localStorage.getItem("theme");
    if (saved === "light") return true;
    if (saved === "dark") return false;
    return window.matchMedia("(prefers-color-scheme: light)").matches;
  });

  useEffect(() => {
    window.localStorage.setItem("theme", isLight ? "light" : "dark");
  }, [isLight]);

  return (
    <main className={`relative min-h-screen overflow-hidden bg-grid px-3 py-4 sm:px-8 sm:py-10 ${isLight ? "theme-light" : "theme-dark"}`}>
      <div
        className={`animate-float pointer-events-none absolute -left-20 top-6 h-72 w-72 rounded-full blur-[110px] ${
          isLight ? "bg-emerald-500/15" : "bg-emerald-500/20"
        }`}
      />
      <div
        className={`animate-float-slow pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full blur-[120px] ${
          isLight ? "bg-sky-400/20" : "bg-cyan-500/10"
        }`}
      />
      <div
        className={`pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full blur-[130px] ${
          isLight ? "bg-emerald-300/20" : "bg-emerald-300/10"
        }`}
      />

      <section className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[360px,1fr]">
        <aside
          className={`hero-panel panel-ring rounded-2xl border p-5 sm:p-6 ${
            isLight ? "border-emerald-700/20" : "border-emerald-200/20"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className={`font-terminal text-xs tracking-[0.24em] ${isLight ? "text-emerald-900/80" : "text-emerald-200/80"}`}>
              BACKEND DEVELOPER
            </p>
            <button
              type="button"
              onClick={() => setIsLight((prev) => !prev)}
              className={`rounded-md border px-3 py-1 font-terminal text-xs transition ${
                isLight
                  ? "border-emerald-800/25 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                  : "border-emerald-200/25 bg-emerald-500/10 text-emerald-100 hover:bg-emerald-400/20"
              }`}
            >
              {isLight ? "Dark Mode" : "Light Mode"}
            </button>
          </div>
          <h1 className={`mt-3 text-3xl font-semibold uppercase leading-tight sm:text-4xl ${isLight ? "text-emerald-950" : "text-white"}`}>
            Backend systems for web and mobile apps.
          </h1>
          <p
            className={`mt-2 font-terminal text-xs tracking-[0.16em] ${
              isLight ? "text-emerald-900/70" : "text-emerald-200/70"
            }`}
          >
            CURRENTLY BUILDING ENJOYBOOK APIS
          </p>
          <p className={`mt-4 text-sm leading-relaxed ${isLight ? "text-emerald-900/85" : "text-emerald-100/80"}`}>
            I design and build APIs, business logic, and integrations that power production products across platforms.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 font-terminal text-xs">
            <div
              className={`rounded-lg border p-3 ${
                isLight ? "border-emerald-800/20 bg-emerald-100/70" : "border-emerald-200/20 bg-emerald-500/10"
              }`}
            >
              <p className={isLight ? "text-emerald-900/60" : "text-emerald-100/60"}>Role</p>
              <p className={`mt-1 text-xl ${isLight ? "text-emerald-900" : "text-emerald-100"}`}>Backend</p>
            </div>
            <div
              className={`rounded-lg border p-3 ${
                isLight ? "border-sky-800/20 bg-sky-100/70" : "border-emerald-200/20 bg-cyan-500/10"
              }`}
            >
              <p className={isLight ? "text-emerald-900/60" : "text-emerald-100/60"}>Focus</p>
              <p className={`mt-1 text-xl ${isLight ? "text-emerald-900" : "text-emerald-100"}`}>APIs</p>
            </div>
          </div>

          <div className={`mt-6 flex flex-wrap gap-2 font-terminal text-xs ${isLight ? "text-emerald-900/85" : "text-emerald-100/80"}`}>
            <span
              className={`rounded-full border px-3 py-1 ${
                isLight ? "border-emerald-800/25 bg-emerald-100/80" : "border-emerald-200/25 bg-emerald-500/10"
              }`}
            >
              Node.js
            </span>
            <span
              className={`rounded-full border px-3 py-1 ${
                isLight ? "border-emerald-800/25 bg-emerald-100/80" : "border-emerald-200/25 bg-emerald-500/10"
              }`}
            >
              REST APIs
            </span>
            <span
              className={`rounded-full border px-3 py-1 ${
                isLight ? "border-emerald-800/25 bg-emerald-100/80" : "border-emerald-200/25 bg-emerald-500/10"
              }`}
            >
              SQL
            </span>
          </div>
          <p className={`mt-6 text-xs ${isLight ? "text-emerald-900/70" : "text-emerald-100/70"}`}>
            Tip: run <span className="font-terminal">experience</span> then open links directly in the terminal.
          </p>
        </aside>

        <section
          className={`terminal-window panel-ring flex h-[calc(100vh-20rem)] min-h-[420px] flex-col overflow-hidden rounded-2xl border sm:h-[calc(100vh-5rem)] ${
            isLight ? "border-emerald-800/20" : "border-emerald-300/20"
          }`}
        >
          <header
            className={`flex items-center justify-between border-b px-4 py-3 font-terminal text-xs tracking-[0.18em] backdrop-blur ${
              isLight
                ? "border-emerald-800/20 bg-emerald-50/85 text-emerald-900/80"
                : "border-emerald-300/20 bg-zinc-950/80 text-emerald-200/70"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
            </div>
            <span>TERMINAL PORTFOLIO</span>
            <span className="opacity-70">LIVE</span>
          </header>
          <Terminal isLight={isLight} />
        </section>
      </section>
    </main>
  );
}
