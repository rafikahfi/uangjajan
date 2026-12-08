import { Calendar, ChevronRight } from "lucide-react";

export default function WeeklyBudgetCard({ onOpenWeeklyBudget }) {
  return (
    <button
      type="button"
      onClick={onOpenWeeklyBudget}
      className="flex w-full items-center justify-between rounded-3xl border border-gray-100 bg-brand-surface p-5 text-left shadow-xs transition-colors hover:bg-gray-50 cursor-pointer"
    >
      <div className="flex items-center gap-3.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
          <Calendar className="h-5 w-5" aria-hidden="true" />
        </span>

        <div>
          <p className="text-sm font-bold text-brand-dark">Atur uang bulanan</p>
          <p className="mt-0.5 text-xs text-brand-muted">Pantau pengeluaran dan kondisi keuanganmu</p>
        </div>
      </div>

      <ChevronRight className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
    </button>
  );
}
