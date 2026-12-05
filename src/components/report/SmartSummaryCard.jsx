import { Sparkles } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";

export default function SmartSummaryCard({ smartSummary, allocationRule }) {
  const savingsAmount = Number(smartSummary?.savingsAmount) || 0;
  const savingsTargetAmount = Number(allocationRule?.savings?.budget) || 0;
  const needs = allocationRule?.needs;
  const wants = allocationRule?.wants;
  const savings = allocationRule?.savings;

  return (
    <aside
      aria-label="Rangkuman cerdas keuangan"
      className="flex flex-col justify-between rounded-3xl bg-brand-forest p-6 text-brand-surface shadow-sm lg:col-span-5 lg:p-7"
    >
      <div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-brand-lime">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>

        <p className="mt-5 text-[11px] font-semibold tracking-wider text-white/65 uppercase">
          {smartSummary?.badgeLabel || "ATURAN 50 / 30 / 20"}
        </p>
        <h2 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">{smartSummary?.headline}</h2>
        <p className="mt-3 text-sm leading-relaxed text-white/75">{smartSummary?.description}</p>

        {needs && wants && savings && (
          <div className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-white/80">
                Kebutuhan <strong className="text-white">(50%)</strong>
              </span>
              <span className="font-semibold text-white">
                {formatRupiah(needs.actual)} <span className="text-white/60">/ {formatRupiah(needs.budget)}</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-white/80">
                Keinginan <strong className="text-white">(30%)</strong>
              </span>
              <span className="font-semibold text-white">
                {formatRupiah(wants.actual)} <span className="text-white/60">/ {formatRupiah(wants.budget)}</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
              <span className="text-brand-lime">
                Tabungan <strong>(20%)</strong>
              </span>
              <span className="font-bold text-brand-lime">
                {formatRupiah(savings.actual)} <span className="text-white/65">/ {formatRupiah(savings.budget)}</span>
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/10 px-4 py-3.5">
        <p className="text-xs text-white/70">{smartSummary?.savingsLabel || "Porsi tabungan (target 20% pemasukan)"}</p>
        <p className="mt-1 text-lg font-bold text-brand-lime">
          +{formatRupiah(savingsAmount)}
          {savingsTargetAmount > 0 && (
            <span className="ml-1.5 text-xs font-medium text-white/70">
              (ideal {formatRupiah(savingsTargetAmount)})
            </span>
          )}
        </p>
      </div>
    </aside>
  );
}
