import { ArrowDown } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";

export default function ExpenseBreakdownCard({ report }) {
  const totalExpense = Number(report?.totalExpense) || 0;
  const categories = report?.categories ?? [];

  return (
    <article
      aria-label="Rincian total pengeluaran per kategori"
      className="flex h-fit flex-col justify-start rounded-3xl border border-gray-100 bg-brand-surface p-6 shadow-xs lg:col-span-7 lg:p-7"
    >
      <div>
        <p className="text-[11px] font-semibold tracking-wider text-brand-muted uppercase">TOTAL PENGELUARAN</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
          {formatRupiah(totalExpense)}
        </p>

        {report?.comparisonText && (
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{report.comparisonText}</span>
          </p>
        )}

        <div
          role="img"
          aria-label="Proporsi pengeluaran berdasarkan kategori"
          className="mt-6 flex h-3 w-full overflow-hidden rounded-full bg-gray-100"
        >
          {categories.map((cat) => (
            <div
              key={cat.id}
              style={{ width: `${Math.max(0, Number(cat.percentage) || 0)}%` }}
              className={`h-full ${cat.barClass}`}
            />
          ))}
        </div>
      </div>

      <ul aria-label="Daftar kategori pengeluaran" className="mt-6 divide-y divide-gray-100">
        {categories.map((cat) => (
          <li key={cat.id} className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0 text-sm">
            <div className="flex min-w-0 items-center gap-3">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${cat.dotClass}`} aria-hidden="true" />
              <span className="truncate font-medium text-brand-dark">{cat.name}</span>
            </div>

            <div className="flex shrink-0 items-center gap-4">
              <span className="font-bold text-brand-dark">{formatRupiah(cat.amount)}</span>
              <span className="w-9 text-right text-xs text-brand-muted">{cat.percentage}%</span>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
