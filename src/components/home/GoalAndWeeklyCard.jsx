import { useEffect, useState } from "react";
import { Calendar, Check, ChevronLeft, ChevronRight, Disc, Plus } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";

function renderGoalRupiah(amount, isHidden, dotClass = "text-base sm:text-lg") {
  if (!isHidden) {
    return formatRupiah(amount);
  }

  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span>Rp</span>
      <span className={`font-bold tracking-widest ${dotClass}`}>••••••••</span>
    </span>
  );
}

export default function GoalAndWeeklyCard({
  targets = [],
  goal,
  isBalanceHidden = false,
  onCreateTargetClick,
  onAddSaving,
  onOpenWeeklyBudget,
}) {
  const list = targets.length > 0 ? targets : goal ? [goal] : [];
  const hasActiveGoal = list.length > 0;
  const [activeIndex, setActiveIndex] = useState(0);
  const [resetTick, setResetTick] = useState(0);

  useEffect(() => {
    if (list.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % list.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [list.length, resetTick]);

  const safeIndex = list.length > 0 ? activeIndex % list.length : 0;
  const currentGoal = list[safeIndex] ?? null;

  const savedAmount = Number(currentGoal?.savedAmount) || 0;
  const targetAmount = Number(currentGoal?.targetAmount) || 0;
  const progressPercent = targetAmount > 0 ? Math.min(100, Math.round((savedAmount / targetAmount) * 100)) : 0;
  const isGoalCompleted = targetAmount > 0 && savedAmount >= targetAmount;

  function handlePrev() {
    if (list.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + list.length) % list.length);
    setResetTick((prev) => prev + 1);
  }

  function handleNext() {
    if (list.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % list.length);
    setResetTick((prev) => prev + 1);
  }

  function handleSelectIndex(idx) {
    setActiveIndex(idx);
    setResetTick((prev) => prev + 1);
  }

  return (
    <div className="flex flex-col gap-5">
      <section
        aria-label={hasActiveGoal ? "Target tabungan aktif" : "Belum ada target tabungan"}
        className="rounded-3xl bg-brand-lime p-6 text-brand-forest shadow-xs transition-all lg:p-7"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-forest text-brand-lime">
            <Disc className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="flex items-center gap-1.5">
            {hasActiveGoal && list.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Target sebelumnya"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/60 text-brand-forest transition-colors hover:bg-white/90 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Target berikutnya"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/60 text-brand-forest transition-colors hover:bg-white/90 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}

            <span className="rounded-full bg-white/60 px-3 py-1 text-xs font-bold tracking-wide text-brand-forest uppercase">
              {hasActiveGoal ? (isGoalCompleted ? "TERPENUHI" : "TARGET AKTIF") : "MULAI MENABUNG"}
            </span>
          </div>
        </div>

        {hasActiveGoal ? (
          <>
            <div className="mt-5">
              <p className="truncate text-sm font-medium text-brand-forest/80">{currentGoal.title}</p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {renderGoalRupiah(savedAmount, isBalanceHidden, "text-lg sm:text-xl")}
              </p>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span>{progressPercent}% terkumpul</span>
                <span>{renderGoalRupiah(targetAmount, isBalanceHidden, "text-xs")}</span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Progres tabungan ${currentGoal.title}`}
                className="h-2 w-full overflow-hidden rounded-full bg-brand-forest/15"
              >
                <div
                  style={{ width: `${progressPercent}%` }}
                  className="h-full rounded-full bg-brand-forest transition-all duration-500"
                />
              </div>

              {list.length > 1 && (
                <div className="mt-3 flex items-center justify-center gap-1.5" aria-label="Pilih target">
                  {list.map((item, idx) => (
                    <button
                      key={item.id ?? idx}
                      type="button"
                      onClick={() => handleSelectIndex(idx)}
                      aria-label={`Lihat target ${item.title}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === safeIndex ? "w-5 bg-brand-forest" : "w-1.5 bg-brand-forest/30"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={isGoalCompleted}
              onClick={() => {
                if (!isGoalCompleted) onAddSaving?.(currentGoal);
              }}
              aria-label={isGoalCompleted ? `Target ${currentGoal.title} sudah terpenuhi` : "Tambah tabungan"}
              className={`mt-5 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition-colors ${
                isGoalCompleted
                  ? "cursor-not-allowed bg-white/60 text-brand-forest/65"
                  : "bg-brand-surface text-brand-forest hover:bg-white/90 cursor-pointer"
              }`}
            >
              {isGoalCompleted ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Target terpenuhi</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah tabungan</span>
                </>
              )}
            </button>
          </>
        ) : (
          <>
            <div className="mt-5">
              <h2 className="text-lg font-extrabold tracking-tight text-brand-forest">Belum ada target tabungan</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-brand-forest/85">
                Alokasikan sebagian uang jajanmu ke tujuan yang jelas—mulai dari barang impian sampai dana cadangan.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onCreateTargetClick?.()}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-brand-surface py-2.5 text-sm font-semibold text-brand-forest transition-colors hover:bg-white/90 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Buat target tabungan</span>
            </button>
          </>
        )}
      </section>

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
            <p className="text-sm font-bold text-brand-dark">Atur uang mingguan</p>
            <p className="mt-0.5 text-xs text-brand-muted">Buat batas jajan agar tetap hemat</p>
          </div>
        </div>

        <ChevronRight className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
      </button>
    </div>
  );
}
