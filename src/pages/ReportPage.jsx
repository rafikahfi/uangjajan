import { useMemo } from "react";
import { Plus } from "lucide-react";
import { computeFinancialMetrics } from "../utils/transactionMetrics";
import ExpenseBreakdownCard from "../components/report/ExpenseBreakdownCard";
import SmartSummaryCard from "../components/report/SmartSummaryCard";

export default function ReportPage({ transactions = [], targets = [], periodStartDay = 27, onOpenTransactionModal }) {
  const { computedReport } = useMemo(
    () => computeFinancialMetrics(transactions, targets, periodStartDay),
    [transactions, targets, periodStartDay],
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 md:pb-12 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-brand-forest uppercase">UANG JAJAN</p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">Laporan</h1>

          <p className="mt-1 text-sm text-brand-muted">
            Kenali pola pengeluaran dan alokasi keuanganmu berdasarkan periode keuangan.
          </p>

          <p className="mt-2 text-xs font-semibold text-brand-forest">Periode berjalan: {computedReport.periodLabel}</p>
        </div>

        <button
          type="button"
          onClick={onOpenTransactionModal}
          aria-label="Tambah transaksi"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-lime text-brand-forest shadow-xs transition-opacity hover:opacity-90 sm:h-auto sm:w-auto sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm sm:font-semibold cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Tambah transaksi</span>
        </button>
      </div>

      <section aria-label="Ringkasan laporan keuangan" className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <ExpenseBreakdownCard report={computedReport} />

        <SmartSummaryCard smartSummary={computedReport.smartSummary} allocationRule={computedReport.allocationRule} />
      </section>
    </main>
  );
}
