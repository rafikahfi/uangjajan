import { TONE_OPTIONS } from "./targetModalUtils";

export default function TargetForm({
  isEdit,
  title,
  setTitle,
  targetAmount,
  setTargetAmount,
  initialSaved,
  setInitialSaved,
  deadlineDate,
  setDeadlineDate,
  tone,
  setTone,
  errorMsg,
  onFieldChange,
  onSubmit,
  onClose,
  formatThousandsInput,
  isSubmitting,
}) {
  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-4">
      <div>
        <label htmlFor="target-title" className="block text-xs font-semibold text-brand-dark">
          Nama target
        </label>
        <input
          id="target-title"
          type="text"
          value={title}
          onChange={(e) => onFieldChange(setTitle, e.target.value)}
          placeholder="Contoh: Keyboard mechanical atau Dana darurat"
          className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="target-goal" className="block text-xs font-semibold text-brand-dark">
            Target dana (Rp)
          </label>
          <input
            id="target-goal"
            type="text"
            inputMode="numeric"
            value={targetAmount}
            onChange={(e) => onFieldChange(setTargetAmount, formatThousandsInput(e.target.value))}
            placeholder="1.500.000"
            className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="target-initial" className="block text-xs font-semibold text-brand-dark">
            {isEdit ? "Tabungan terkumpul (Rp)" : "Tabungan awal (Rp, opsional)"}
          </label>
          <input
            id="target-initial"
            type="text"
            inputMode="numeric"
            value={initialSaved}
            onChange={(e) => onFieldChange(setInitialSaved, formatThousandsInput(e.target.value))}
            placeholder="0"
            className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="target-deadline" className="block text-xs font-semibold text-brand-dark">
            Target sampai kapan (opsional)
          </label>
          <input
            id="target-deadline"
            type="date"
            value={deadlineDate}
            onChange={(e) => onFieldChange(setDeadlineDate, e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="target-tone" className="block text-xs font-semibold text-brand-dark">
            Warna kartu
          </label>
          <select
            id="target-tone"
            value={tone}
            onChange={(e) => onFieldChange(setTone, e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
          >
            {TONE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {errorMsg && <p className="text-xs font-semibold text-brand-coral">{errorMsg}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-xl border border-gray-200 bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-dark transition-colors hover:bg-brand-bg cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-brand-lime px-4 py-2 text-xs font-semibold text-brand-forest transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Buat target"}
        </button>
      </div>
    </form>
  );
}
