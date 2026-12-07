import { TRANSACTION_CATEGORIES } from "../../../constants/transactionData";

export default function TransactionForm({
  isEditMode,
  isSavingEdit,
  isSubmitting,
  type,
  title,
  amount,
  trxDate,
  categoryLabel,
  errorMsg,
  onTypeChange,
  onTitleChange,
  onAmountChange,
  onDateChange,
  onCategoryChange,
  onSubmit,
  onClose,
}) {
  const availableCategories = TRANSACTION_CATEGORIES.filter((category) => category.type === type);
  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-4">
      {!isSavingEdit && (
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-brand-bg p-1">
          <button
            type="button"
            onClick={() => onTypeChange("expense")}
            disabled={isSubmitting}
            className={`rounded-xl py-2 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
              type === "expense" ? "bg-brand-forest text-brand-lime" : "text-brand-muted hover:text-brand-dark"
            }`}
          >
            Pengeluaran
          </button>

          <button
            type="button"
            onClick={() => onTypeChange("income")}
            disabled={isSubmitting}
            className={`rounded-xl py-2 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
              type === "income" ? "bg-brand-forest text-brand-lime" : "text-brand-muted hover:text-brand-dark"
            }`}
          >
            Pemasukan
          </button>
        </div>
      )}

      {isSavingEdit && (
        <div className="rounded-xl bg-brand-forest/10 px-3.5 py-2.5">
          <p className="text-xs font-semibold text-brand-forest">Transaksi Tabungan</p>
          <p className="mt-0.5 text-xs text-brand-muted">Transaksi ini terhubung dengan target tabungan.</p>
        </div>
      )}

      <div>
        <label htmlFor="trx-title" className="block text-xs font-semibold text-brand-dark">
          Judul / catatan
        </label>
        <input
          id="trx-title"
          type="text"
          value={title}
          onChange={onTitleChange}
          disabled={isSubmitting}
          placeholder="Contoh: Kopi susu atau Uang saku"
          className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="trx-amount" className="block text-xs font-semibold text-brand-dark">
            Nominal (Rp)
          </label>
          <input
            id="trx-amount"
            type="text"
            inputMode="numeric"
            value={amount}
            onChange={onAmountChange}
            disabled={isSubmitting}
            placeholder="15.000"
            className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        <div>
          <label htmlFor="trx-date" className="block text-xs font-semibold text-brand-dark">
            Tanggal transaksi
          </label>
          <input
            id="trx-date"
            type="date"
            value={trxDate}
            onChange={onDateChange}
            disabled={isSubmitting}
            className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>
      </div>

      {!isSavingEdit && (
        <div>
          <label htmlFor="trx-category" className="block text-xs font-semibold text-brand-dark">
            Kategori
          </label>
          <select
            id="trx-category"
            value={categoryLabel}
            onChange={onCategoryChange}
            disabled={isSubmitting}
            className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {availableCategories.map((cat) => (
              <option key={cat.label} value={cat.label}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {errorMsg && <p className="text-xs font-semibold text-brand-coral">{errorMsg}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-xl border border-gray-200 bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-dark transition-colors hover:bg-brand-bg cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-brand-lime px-4 py-2 text-xs font-semibold text-brand-forest transition-opacity hover:opacity-90 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Menyimpan..." : isEditMode ? "Simpan perubahan" : "Simpan transaksi"}
        </button>
      </div>
    </form>
  );
}
