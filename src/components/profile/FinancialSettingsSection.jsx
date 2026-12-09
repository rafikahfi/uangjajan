import { CalendarDays, Wallet } from "lucide-react";

export default function FinancialSettingsSection({
  periodStartDay,
  financialPeriod,
  isUpdatingPeriod,
  periodError,
  handlePeriodStartDayChange,
}) {
  return (
    <section className="mt-5 rounded-3xl border border-gray-100 bg-brand-surface p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-bg text-brand-forest">
          <Wallet className="h-5 w-5" aria-hidden="true" />
        </span>

        <div>
          <h2 className="font-bold text-brand-dark">Pengaturan keuangan</h2>
          <p className="mt-0.5 text-xs text-brand-muted">Sesuaikan periode perhitungan keuanganmu.</p>
        </div>
      </div>

      <div className="mt-6">
        <label htmlFor="period-start-day" className="block text-sm font-semibold text-brand-dark">
          Tanggal mulai periode keuangan
        </label>

        <p className="mt-1 text-xs leading-relaxed text-brand-muted">
          Pilih tanggal yang menjadi awal periode keuangan setiap bulan. Contohnya, tanggal 27 berarti periode berjalan
          dari tanggal 27 sampai tanggal 26 bulan berikutnya.
        </p>

        <div className="mt-4">
          <select
            id="period-start-day"
            value={periodStartDay}
            onChange={handlePeriodStartDayChange}
            disabled={isUpdatingPeriod}
            className="w-full rounded-xl border border-gray-200 bg-brand-surface px-4 py-3 text-sm font-semibold text-brand-dark outline-none transition-colors hover:border-brand-forest/40 focus:border-brand-forest disabled:cursor-not-allowed disabled:opacity-60"
          >
            {Array.from({ length: 28 }, (_, index) => index + 1).map((day) => (
              <option key={day} value={day}>
                Tanggal {day}
              </option>
            ))}
          </select>

          {isUpdatingPeriod && <p className="mt-2 text-xs font-medium text-brand-muted">Menyimpan pengaturan...</p>}

          {periodError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {periodError}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-brand-bg p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-brand-muted">
          <CalendarDays className="h-4 w-4 text-brand-forest" aria-hidden="true" />
          Periode keuangan saat ini
        </div>

        <p className="mt-2 text-lg font-bold text-brand-forest">{financialPeriod.label}</p>

        <p className="mt-1 text-xs text-brand-muted">
          Periode akan diperbarui otomatis mengikuti tanggal yang kamu pilih.
        </p>
      </div>
    </section>
  );
}
