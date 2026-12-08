export default function DepositForm({
  selectedTarget,
  depositAmount,
  setDepositAmount,
  depositDate,
  setDepositDate,
  errorMsg,
  onFieldChange,
  onSubmit,
  onClose,
  formatThousandsInput,
  isSubmitting,
}) {
  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-4">
      <p className="text-xs text-brand-muted">
        Terkumpul saat ini:{" "}
        <strong className="text-brand-dark">{Number(selectedTarget.savedAmount || 0).toLocaleString("id-ID")}</strong>{" "}
        dari{" "}
        <strong className="text-brand-dark">{Number(selectedTarget.targetAmount || 0).toLocaleString("id-ID")}</strong>
      </p>

      <div>
        <label htmlFor="deposit-amount" className="block text-xs font-semibold text-brand-dark">
          Nominal setoran tabungan (Rp)
        </label>
        <input
          id="deposit-amount"
          type="text"
          inputMode="numeric"
          value={depositAmount}
          onChange={(e) => onFieldChange(setDepositAmount, formatThousandsInput(e.target.value))}
          placeholder="50.000"
          className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="deposit-date" className="block text-xs font-semibold text-brand-dark">
          Tanggal nabung
        </label>
        <input
          id="deposit-date"
          type="date"
          value={depositDate}
          onChange={(e) => onFieldChange(setDepositDate, e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
        />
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
          {isSubmitting ? "Menyimpan..." : "Simpan tabungan"}
        </button>
      </div>
    </form>
  );
}
