import { useState } from "react";
import { Compass, Laptop, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";
import DeleteTargetModal from "./DeleteTargetModal";

const TARGET_TONE_MAP = {
  forest: {
    iconWrap: "bg-brand-forest/10 text-brand-forest",
    barFill: "bg-brand-forest",
    percentText: "text-brand-forest",
    Icon: Sparkles,
  },
  orange: {
    iconWrap: "bg-orange-100 text-orange-600",
    barFill: "bg-orange-400",
    percentText: "text-orange-600",
    Icon: Compass,
  },
  emerald: {
    iconWrap: "bg-emerald-100 text-emerald-700",
    barFill: "bg-emerald-600",
    percentText: "text-emerald-700",
    Icon: Laptop,
  },
};

function formatShortDate(dateStr) {
  if (!dateStr) return "";

  const [y, m, d] = dateStr.split("-").map(Number);

  if (!y || !m || !d) return dateStr;

  return new Date(y, m - 1, d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TargetCard({ target, onDepositClick, onEditTarget, onDeleteTarget }) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const saved = Number(target?.savedAmount) || 0;
  const total = Number(target?.targetAmount) || 0;

  const percentage = total > 0 ? Math.min(100, Math.round((saved / total) * 100)) : 0;

  const remaining = Math.max(0, total - saved);
  const isCompleted = total > 0 && saved >= total;

  const style = TARGET_TONE_MAP[target.tone] ?? TARGET_TONE_MAP.forest;
  const IconComponent = style.Icon;

  const lastSavedText = target?.lastSavedDate ? formatShortDate(target.lastSavedDate) : "";

  const deadlineText = target?.deadlineDate ? formatShortDate(target.deadlineDate) : "";

  async function handleConfirmDelete() {
    if (isDeleting) return;

    setIsDeleting(true);

    try {
      const result = await onDeleteTarget?.(target.id);

      if (result?.error) return;

      setIsConfirmOpen(false);
    } catch (error) {
      console.error("Gagal menghapus target:", error);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <article
        aria-label={`Target ${target.title}`}
        className="flex flex-col justify-between rounded-3xl border border-gray-100 bg-brand-surface p-6 shadow-xs transition-shadow hover:shadow-sm"
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${style.iconWrap}`}>
              <IconComponent className="h-4 w-4" aria-hidden="true" />
            </span>

            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {onEditTarget && (
                <button
                  type="button"
                  onClick={() => onEditTarget(target)}
                  aria-label={`Edit target ${target.title}`}
                  className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-brand-surface px-2.5 py-1.5 text-xs font-semibold text-brand-dark transition-colors hover:border-brand-forest/30 hover:bg-brand-bg cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-brand-forest" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              )}

              {onDeleteTarget && (
                <button
                  type="button"
                  onClick={() => setIsConfirmOpen(true)}
                  aria-label={`Hapus target ${target.title}`}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-coral/10 px-2.5 py-1.5 text-xs font-semibold text-brand-coral transition-colors hover:bg-brand-coral/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              )}

              {onDepositClick && (
                <button
                  type="button"
                  disabled={isCompleted}
                  onClick={() => {
                    if (!isCompleted) onDepositClick(target);
                  }}
                  aria-label={isCompleted ? `Target ${target.title} sudah terpenuhi` : `Nabung untuk ${target.title}`}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isCompleted
                      ? "cursor-not-allowed bg-gray-100 text-brand-muted opacity-70"
                      : "bg-brand-bg text-brand-forest hover:bg-brand-lime/50 cursor-pointer"
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isCompleted ? "Terpenuhi" : "Nabung"}</span>
                </button>
              )}
            </div>
          </div>

          <h2 className="mt-5 text-base font-bold text-brand-dark">{target.title}</h2>

          <p className="mt-1 text-xs text-brand-muted">
            {formatRupiah(saved)} dari {formatRupiah(total)}
          </p>

          {(lastSavedText || deadlineText) && (
            <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-brand-muted">
              {lastSavedText && <span>Nabung: {lastSavedText}</span>}
              {deadlineText && <span>Target: {deadlineText}</span>}
            </div>
          )}
        </div>

        <div className="mt-5">
          <div
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progres tabungan ${target.title}`}
            className="h-2 w-full overflow-hidden rounded-full bg-gray-100"
          >
            <div
              style={{ width: `${percentage}%` }}
              className={`h-full rounded-full transition-all ${style.barFill} ${
                target.tone === "forest" ? "target-progress-forest" : ""
              }`}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className={`font-semibold ${style.percentText}`}>{percentage}% tercapai</span>

            <span className="text-brand-muted">{formatRupiah(remaining)} lagi</span>
          </div>
        </div>
      </article>

      {isConfirmOpen && (
        <DeleteTargetModal
          target={target}
          saved={saved}
          total={total}
          percentage={percentage}
          isDeleting={isDeleting}
          onClose={() => {
            if (!isDeleting) setIsConfirmOpen(false);
          }}
          onConfirm={handleConfirmDelete}
        />
      )}
    </>
  );
}
