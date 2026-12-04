import { useState } from "react";
import { X } from "lucide-react";
import { TRANSACTION_CATEGORIES } from "../../constants/transactionData";
import { formatThousandsInput, parseFormattedAmount } from "../../utils/formatCurrency";

function getTodayDateInput() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTransactionTimeLabel(dateStr, isToday) {
  if (!dateStr) return "Hari ini";
  const [y, m, d] = dateStr.split("-").map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  const formattedDate = dateObj.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (isToday) {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${formattedDate}, ${hours}:${minutes}`;
  }

  return formattedDate;
}

export default function TransactionModal({
  isOpen,
  mode = "create",
  initialTransaction = null,
  onClose,
  onAddTransaction,
  onUpdateTransaction,
}) {
  const isEditMode = mode === "edit" && Boolean(initialTransaction);

  const initialNumericVal = isEditMode && initialTransaction ? Math.abs(Number(initialTransaction.amount) || 0) : 0;

  const [type, setType] = useState(
    isEditMode && initialTransaction ? (Number(initialTransaction.amount) > 0 ? "income" : "expense") : "expense",
  );
  const [title, setTitle] = useState(isEditMode && initialTransaction ? initialTransaction.title || "" : "");
  const [amount, setAmount] = useState(initialNumericVal > 0 ? formatThousandsInput(String(initialNumericVal)) : "");
  const [categoryLabel, setCategoryLabel] = useState(
    isEditMode && initialTransaction ? initialTransaction.category || "Makanan" : "Makanan",
  );
  const [trxDate, setTrxDate] = useState(
    isEditMode && initialTransaction && /^\d{4}-\d{2}-\d{2}$/.test(initialTransaction.date || "")
      ? initialTransaction.date
      : getTodayDateInput,
  );
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  function handleClose() {
    setErrorMsg("");
    onClose();
  }

  function handleTypeChange(nextType) {
    setType(nextType);
    setErrorMsg("");
    if (nextType === "income") {
      setCategoryLabel("Pemasukan");
    } else if (categoryLabel === "Pemasukan") {
      setCategoryLabel("Makanan");
    }
  }

  function handleAmountChange(e) {
    const formatted = formatThousandsInput(e.target.value);
    setAmount(formatted);
    if (errorMsg) setErrorMsg("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    const numericAmount = parseFormattedAmount(amount);
    const chosenDate = trxDate || getTodayDateInput();

    if (!cleanTitle) {
      setErrorMsg("Isi nama atau catatan transaksi dulu.");
      return;
    }

    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg("Nominal harus lebih dari 0.");
      return;
    }

    const foundCategory =
      TRANSACTION_CATEGORIES.find((cat) => cat.label === categoryLabel) ?? TRANSACTION_CATEGORIES[0];

    const signedAmount = type === "income" ? Math.abs(numericAmount) : -Math.abs(numericAmount);
    const isToday = chosenDate === getTodayDateInput();

    if (isEditMode && initialTransaction) {
      const dateChanged = chosenDate !== initialTransaction.date;
      const nextTimeLabel = dateChanged
        ? formatTransactionTimeLabel(chosenDate, isToday)
        : initialTransaction.timeLabel || formatTransactionTimeLabel(chosenDate, isToday);

      onUpdateTransaction?.({
        ...initialTransaction,
        title: cleanTitle,
        category: foundCategory.label,
        date: chosenDate,
        timeLabel: nextTimeLabel,
        amount: signedAmount,
        tone: foundCategory.tone,
      });
    } else {
      onAddTransaction?.({
        id: `trx-${Date.now()}`,
        title: cleanTitle,
        category: foundCategory.label,
        date: chosenDate,
        timeLabel: formatTransactionTimeLabel(chosenDate, isToday),
        amount: signedAmount,
        tone: foundCategory.tone,
      });
    }

    setErrorMsg("");
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-brand-surface p-6 shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <h2 id="transaction-modal-title" className="text-lg font-bold text-brand-dark">
            {isEditMode ? "Edit transaksi" : "Tambah transaksi"}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup modal"
            className="rounded-full p-1.5 text-brand-muted transition-colors hover:bg-brand-bg hover:text-brand-dark cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-brand-bg p-1">
            <button
              type="button"
              onClick={() => handleTypeChange("expense")}
              className={`rounded-xl py-2 text-xs font-semibold transition-colors cursor-pointer ${
                type === "expense" ? "bg-brand-forest text-brand-lime" : "text-brand-muted hover:text-brand-dark"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange("income")}
              className={`rounded-xl py-2 text-xs font-semibold transition-colors cursor-pointer ${
                type === "income" ? "bg-brand-forest text-brand-lime" : "text-brand-muted hover:text-brand-dark"
              }`}
            >
              Pemasukan
            </button>
          </div>

          <div>
            <label htmlFor="trx-title" className="block text-xs font-semibold text-brand-dark">
              Judul / catatan
            </label>
            <input
              id="trx-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="Contoh: Kopi susu atau Uang saku"
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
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
                onChange={handleAmountChange}
                placeholder="15.000"
                className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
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
                onChange={(e) => {
                  setTrxDate(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="trx-category" className="block text-xs font-semibold text-brand-dark">
              Kategori
            </label>
            <select
              id="trx-category"
              value={categoryLabel}
              onChange={(e) => setCategoryLabel(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
            >
              {TRANSACTION_CATEGORIES.map((cat) => (
                <option key={cat.label} value={cat.label}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {errorMsg && <p className="text-xs font-semibold text-brand-coral">{errorMsg}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-gray-200 bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-dark transition-colors hover:bg-brand-bg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-brand-lime px-4 py-2 text-xs font-semibold text-brand-forest transition-opacity hover:opacity-90 cursor-pointer"
            >
              {isEditMode ? "Simpan perubahan" : "Simpan transaksi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
