import { Moon, Sun } from "lucide-react";

export default function AppearanceSettingsSection({ isDarkMode, onSetTheme }) {
  return (
    <section className="mt-5 rounded-3xl border border-gray-100 bg-brand-surface p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-bg text-brand-forest">
          {isDarkMode ? (
            <Moon className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Sun className="h-5 w-5" aria-hidden="true" />
          )}
        </span>

        <div>
          <h2 className="font-bold text-brand-dark">Pengaturan tampilan</h2>
          <p className="mt-0.5 text-xs text-brand-muted">Sesuaikan tampilan aplikasi sesuai preferensimu.</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSetTheme("light")}
          aria-pressed={!isDarkMode}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
            !isDarkMode
              ? "border-brand-forest bg-brand-forest text-white"
              : "border-gray-200 text-brand-muted hover:bg-brand-bg"
          }`}
        >
          <Sun className="h-4 w-4" aria-hidden="true" />
          Light Mode
        </button>

        <button
          type="button"
          onClick={() => onSetTheme("dark")}
          aria-pressed={isDarkMode}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
            isDarkMode
              ? "border-brand-forest bg-brand-forest text-white"
              : "border-gray-200 text-brand-muted hover:bg-brand-bg"
          }`}
        >
          <Moon className="h-4 w-4" aria-hidden="true" />
          Dark Mode
        </button>
      </div>
    </section>
  );
}
