import { CalendarDays, UserRound, Wallet } from "lucide-react";
import { getFinancialPeriod } from "../utils/transactionMetrics";

export default function ProfilePage({ financialSettings, onUpdateFinancialSettings }) {
  const periodStartDay = Number(financialSettings?.periodStartDay) || 27;
  const financialPeriod = getFinancialPeriod(periodStartDay);

  function handlePeriodStartDayChange(event) {
    onUpdateFinancialSettings({
      ...financialSettings,
      periodStartDay: Number(event.target.value),
    });
  }

  return (
    <main className="mx-auto max-w-4xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 md:pb-12 lg:px-8">
      <div className="mb-7">
        <p className="text-xs font-bold tracking-wider text-brand-forest uppercase">UANG JAJAN</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">Profil</h1>
        <p className="mt-1 text-sm text-brand-muted">Atur preferensi dan pengaturan keuanganmu.</p>
      </div>

      <section className="overflow-hidden rounded-3xl border border-gray-100 bg-brand-surface shadow-xs">
        <div className="flex items-center gap-3 border-b border-gray-100 p-5 sm:p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-800">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>

          <div>
            <h2 className="font-bold text-brand-dark">Informasi pengguna</h2>
            <p className="mt-0.5 text-xs text-brand-muted">Informasi profil akunmu.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-5 sm:p-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-200 text-base font-bold text-orange-900">
            R
          </span>
          <div>
            <p className="font-semibold text-brand-dark">Rafi</p>
            <p className="text-xs text-brand-muted">Pengguna UangJajan</p>
          </div>
        </div>
      </section>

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
            Pilih tanggal yang menjadi awal periode keuangan setiap bulan. Contohnya, tanggal 27 berarti periode
            berjalan dari tanggal 27 sampai tanggal 26 bulan berikutnya.
          </p>

          <select
            id="period-start-day"
            value={periodStartDay}
            onChange={handlePeriodStartDayChange}
            className="mt-4 w-full rounded-xl border border-gray-200 bg-brand-surface px-4 py-3 text-sm font-semibold text-brand-dark outline-none transition-colors hover:border-brand-forest/40 focus:border-brand-forest sm:max-w-xs"
          >
            {Array.from({ length: 31 }, (_, index) => index + 1).map((day) => (
              <option key={day} value={day}>
                Tanggal {day}
              </option>
            ))}
          </select>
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
    </main>
  );
}
