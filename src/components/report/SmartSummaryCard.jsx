import { Sparkles } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";

export default function SmartSummaryCard({ smartSummary }) {
  const savingsAmount = Number(smartSummary?.savingsAmount) || 0;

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
          {smartSummary.badgeLabel}
        </p>
        <h2 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">{smartSummary.headline}</h2>
        <p className="mt-3 text-sm leading-relaxed text-white/75">{smartSummary.description}</p>
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/10 px-4 py-3.5">
        <p className="text-xs text-white/70">{smartSummary.savingsLabel}</p>
        <p className="mt-1 text-lg font-bold text-brand-lime">+{formatRupiah(savingsAmount)}</p>
      </div>
    </aside>
  );
}
