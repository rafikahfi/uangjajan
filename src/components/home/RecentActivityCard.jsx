import { ChevronRight, Plus, ReceiptText } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";

const BADGE_STYLES = {
  orange: "bg-orange-100 text-orange-800",
  green: "bg-emerald-100 text-emerald-800",
  blue: "bg-sky-100 text-sky-800",
  purple: "bg-purple-100 text-purple-800",
  pink: "bg-pink-100 text-pink-800",
  red: "bg-red-100 text-red-800",
};

const MASKED_ACTIVITY_AMOUNT = "Rp ••••••••";

export default function RecentActivityCard({ activities = [], isBalanceHidden = false, onSeeAll, onAddTransaction }) {
  const hasActivities = activities.length > 0;

  return (
    <section
      aria-label="Aktivitas terbaru"
      className="rounded-3xl border border-gray-100 bg-brand-surface p-6 shadow-xs lg:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-brand-dark">Aktivitas terbaru</h2>
          <p className="mt-0.5 text-xs text-brand-muted">Pantau setiap rupiah yang bergerak</p>
        </div>

        {hasActivities && (
          <button
            type="button"
            onClick={onSeeAll}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-forest hover:underline cursor-pointer"
          >
            <span>Lihat semua</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {hasActivities ? (
        <ul className="mt-5 divide-y divide-gray-100">
          {activities.map((item) => {
            const isIncome = item.amount > 0;
            const badgeClass = BADGE_STYLES[item.badgeTone] ?? "activity-badge-neutral";

            return (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${badgeClass}`}
                  >
                    {item.badgeLetter}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-brand-dark">{item.title}</p>
                    <p className="truncate text-xs text-brand-muted">
                      {item.category} · {item.timeLabel}
                    </p>
                  </div>
                </div>

                <span className={`shrink-0 text-sm font-bold ${isIncome ? "text-emerald-600" : "text-brand-dark"}`}>
                  {isBalanceHidden ? (
                    MASKED_ACTIVITY_AMOUNT
                  ) : (
                    <>
                      {isIncome ? "+" : "-"}
                      {formatRupiah(item.amount)}
                    </>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="px-0 py-9">
          <div className="flex h-16 w-16 mx-auto sm:mx-0 items-center justify-center rounded-full bg-brand-bg">
            <ReceiptText className="h-7 w-7 text-brand-forest" aria-hidden="true" />
          </div>

          <div className="mt-4">
            <h3 className="text-base font-bold text-brand-dark">Belum ada aktivitas</h3>

            <p className="mt-1.5 text-xs leading-relaxed text-brand-muted">
              Setiap perjalanan keuangan dimulai dari satu catatan. Yuk, catat pemasukan atau pengeluaran pertamamu!
            </p>
          </div>

          <button
            type="button"
            onClick={onAddTransaction}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-brand-lime py-2.5 text-sm font-semibold text-brand-forest transition-colors hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Catat transaksi</span>
          </button>
        </div>
      )}
    </section>
  );
}
