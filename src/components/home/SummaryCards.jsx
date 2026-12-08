import { ArrowDown, ArrowUp, BarChart2, Eye, EyeOff, PiggyBank, Plus } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";

function renderMaskedRupiah(amount, isHidden, dotClass = "text-base sm:text-lg", showNegativeSign = false) {
  const isNegative = showNegativeSign && Number(amount) < 0;

  if (!isHidden) {
    return `${isNegative ? "-" : ""}${formatRupiah(amount)}`;
  }

  return (
    <span className="inline-flex items-baseline gap-1.5">
      {isNegative && <span>-</span>}
      <span>Rp</span>
      <span className={`font-bold tracking-widest ${dotClass}`}>••••••••</span>
    </span>
  );
}

export default function SummaryCards({
  summary,
  isBalanceHidden = false,
  onToggleBalanceHidden,
  onOpenTransactionModal,
}) {
  const expenseRatio =
    summary.monthlyIncome > 0 ? Math.min(100, Math.round((summary.monthlyExpense / summary.monthlyIncome) * 100)) : 0;

  const summaryItems = [
    {
      label: "Uang masuk",
      amount: summary.monthlyIncome,
      Icon: ArrowDown,
      iconClass: "bg-brand-lime text-brand-forest",
    },
    {
      label: "Uang keluar",
      amount: summary.monthlyExpense,
      Icon: ArrowUp,
      iconClass: "bg-brand-coral/25 text-brand-coral",
    },
    {
      label: "Uang ditabung",
      amount: summary.monthlySavings ?? 0,
      Icon: PiggyBank,
      iconClass: "bg-blue-400/20 text-blue-200",
    },
  ];

  return (
    <section aria-label="Ringkasan saldo dan pengeluaran" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-brand-forest p-6 text-white shadow-sm lg:col-span-7 lg:p-7">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-white/75">Total saldo kamu</p>
            <p className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {renderMaskedRupiah(summary.totalBalance, isBalanceHidden, "text-xl sm:text-2xl", true)}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleBalanceHidden}
            aria-label={isBalanceHidden ? "Tampilkan nominal saldo" : "Sembunyikan nominal saldo"}
            aria-pressed={isBalanceHidden}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20"
          >
            {isBalanceHidden ? (
              <Eye className="h-4 w-4" aria-hidden="true" />
            ) : (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="mt-7 flex flex-col gap-5">
          <div className="grid grid-cols-3 gap-2 sm:flex sm:items-end sm:justify-between sm:gap-3">
            {summaryItems.map(({ label, amount, Icon, iconClass }) => (
              <div key={label} className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full sm:h-8 sm:w-8 ${iconClass}`}
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </span>

                <div className="min-w-0">
                  <span className="block text-[11px] text-white/70 sm:text-xs">{label}</span>
                  <span className="text-xs font-semibold sm:text-sm">
                    {renderMaskedRupiah(amount, isBalanceHidden, "text-[10px]")}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenTransactionModal}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-lime px-5 py-2.5 text-sm font-semibold text-brand-forest transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Catat transaksi</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-3xl border border-gray-100 bg-brand-surface p-6 shadow-xs lg:col-span-5 lg:p-7">
        <div>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-brand-muted">Pengeluaran periode ini</p>
              <p className="mt-2 text-2xl font-bold text-brand-dark sm:text-3xl">
                {renderMaskedRupiah(summary.monthlyExpense, isBalanceHidden, "text-lg sm:text-xl")}
              </p>
            </div>

            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-coral/15 text-brand-coral">
              <BarChart2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-brand-muted">{expenseRatio}% dari uang masuk</span>
              <span className="font-semibold text-brand-dark">
                {renderMaskedRupiah(summary.monthlyIncome, isBalanceHidden, "text-xs")}
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={expenseRatio}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Persentase pengeluaran periode ini terhadap uang masuk"
              className="h-2 w-full overflow-hidden rounded-full bg-gray-100"
            >
              <div
                style={{ width: `${expenseRatio}%` }}
                className="h-full rounded-full bg-brand-coral transition-all"
              />
            </div>
          </div>
        </div>

        <div className="expense-status-note mt-5 rounded-2xl bg-brand-bg px-4 py-3 text-xs leading-relaxed text-brand-muted">
          {summary.expenseStatusNote}
        </div>
      </div>
    </section>
  );
}
