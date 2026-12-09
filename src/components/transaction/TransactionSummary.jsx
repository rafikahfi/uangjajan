import { Calendar } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";

export default function TransactionSummary({
  summary,
  activeFilter,
  onToggleFilter,
  selectedMonth = "all",
  onChangeMonth,
  monthOptions = [],
  selectedYear = "all",
  onChangeYear,
  yearOptions = [],
}) {
  const income = Number(summary?.monthlyIncome) || 0;
  const expense = Number(summary?.monthlyExpense) || 0;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-dark">Semua transaksi</h2>
          <p className="mt-0.5 text-xs text-brand-muted">
            {summary.periodLabel} · {summary.totalCountLabel}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          {(onChangeMonth || onChangeYear) && (
            <div className="grid grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
              {onChangeMonth && (
                <>
                  <label htmlFor="summary-filter-month" className="sr-only">
                    Pilih bulan
                  </label>
                  <select
                    id="summary-filter-month"
                    value={selectedMonth}
                    onChange={(e) => onChangeMonth(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-brand-surface px-3 py-2 text-xs font-semibold text-brand-dark transition-colors hover:border-brand-forest/30 focus:border-brand-forest focus:outline-none sm:w-auto cursor-pointer"
                  >
                    <option value="all">Semua bulan</option>
                    {monthOptions.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </>
              )}

              {onChangeYear && (
                <>
                  <label htmlFor="summary-filter-year" className="sr-only">
                    Pilih tahun
                  </label>
                  <select
                    id="summary-filter-year"
                    value={selectedYear}
                    onChange={(e) => onChangeYear(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-brand-surface px-3 py-2 text-xs font-semibold text-brand-dark transition-colors hover:border-brand-forest/30 focus:border-brand-forest focus:outline-none sm:w-auto cursor-pointer"
                  >
                    <option value="all">Semua tahun</option>
                    {yearOptions.map((yr) => (
                      <option key={yr} value={String(yr)}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleFilter}
            aria-label="Ubah filter periode transaksi"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-xs font-semibold text-brand-dark transition-colors hover:border-brand-forest/30 hover:bg-brand-bg sm:w-auto cursor-pointer"
          >
            <Calendar className="h-3.5 w-3.5 text-brand-forest" aria-hidden="true" />
            <span>{activeFilter}</span>
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-emerald-900/10 bg-brand-bg p-4 sm:gap-6">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wider text-brand-muted uppercase sm:text-xs">UANG MASUK</p>
          <p className="transaction-income-amount mt-1 truncate text-base font-bold text-emerald-700 sm:text-lg">
            {formatRupiah(income)}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wider text-brand-muted uppercase sm:text-xs">UANG KELUAR</p>
          <p className="mt-1 truncate text-base font-bold text-brand-coral sm:text-lg">{formatRupiah(expense)}</p>
        </div>
      </div>
    </div>
  );
}
