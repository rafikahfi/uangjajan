import { useState } from "react";
import { X } from "lucide-react";
import { TRANSACTION_CATEGORIES } from "../../../constants/transactionData";
import { formatThousandsInput, parseFormattedAmount } from "../../../utils/formatCurrency";
import TransactionForm from "./TransactionForm";
import { getTodayDateInput, formatTransactionTimeLabel } from "./transactionModalUtils";

export default function TransactionModal({
  isOpen,
  mode = "create",
  initialTransaction = null,
  onClose,
  onAddTransaction,
  onUpdateTransaction,
}) {
  const isEditMode = mode === "edit" && Boolean(initialTransaction);
  const isSavingEdit = isEditMode && initialTransaction?.type === "saving";

  const initialNumericVal = isEditMode && initialTransaction ? Math.abs(Number(initialTransaction.amount) || 0) : 0;

  const [type, setType] = useState(
    isEditMode && initialTransaction
      ? initialTransaction.type || (Number(initialTransaction.amount) > 0 ? "income" : "expense")
      : "expense",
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  function handleClose() {
    if (isSubmitting) return;

    setErrorMsg("");
    onClose();
  }

  function handleTypeChange(nextType) {
    setType(nextType);
    setErrorMsg("");

    const defaultCategory = TRANSACTION_CATEGORIES.find((category) => category.type === nextType);

    if (defaultCategory) {
      setCategoryLabel(defaultCategory.label);
    }
  }

  function handleTitleChange(e) {
    const nextTitle = e.target.value;

    setTitle(nextTitle);

    if (/[^a-zA-Z0-9\s-]/.test(nextTitle)) {
      setErrorMsg("Jangan gunakan simbol atau karakter khusus pada judul transaksi.");
      return;
    }

    if (errorMsg) {
      setErrorMsg("");
    }
  }

  function handleAmountChange(e) {
    const formatted = formatThousandsInput(e.target.value);
    setAmount(formatted);

    if (errorMsg) {
      setErrorMsg("");
    }
  }

  function handleDateChange(e) {
    setTrxDate(e.target.value);

    if (errorMsg) {
      setErrorMsg("");
    }
  }

  function handleCategoryChange(e) {
    setCategoryLabel(e.target.value);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (isSubmitting) return;

    const cleanTitle = title.trim();
    const numericAmount = parseFormattedAmount(amount);
    const chosenDate = trxDate || getTodayDateInput();

    if (!cleanTitle) {
      setErrorMsg("Isi nama atau catatan transaksi dulu.");
      return;
    }

    if (/[^a-zA-Z0-9\s-]/.test(cleanTitle)) {
      setErrorMsg("Judul transaksi tidak boleh mengandung simbol atau karakter khusus.");
      return;
    }

    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg("Nominal harus lebih dari 0.");
      return;
    }

    const foundCategory =
      TRANSACTION_CATEGORIES.find((cat) => cat.label === categoryLabel) ?? TRANSACTION_CATEGORIES[0];

    const signedAmount = isSavingEdit
      ? Number(initialTransaction.amount) < 0
        ? -Math.abs(numericAmount)
        : Math.abs(numericAmount)
      : type === "income"
        ? Math.abs(numericAmount)
        : -Math.abs(numericAmount);

    const isToday = chosenDate === getTodayDateInput();

    const dateChanged = isEditMode && chosenDate !== initialTransaction.date;

    const nextTimeLabel =
      isEditMode && !dateChanged
        ? initialTransaction.timeLabel || formatTransactionTimeLabel(chosenDate, isToday)
        : formatTransactionTimeLabel(chosenDate, isToday);

    const transactionData = {
      ...(isEditMode ? initialTransaction : { id: `trx-${Date.now()}` }),
      title: cleanTitle,
      category: isSavingEdit ? initialTransaction.category : foundCategory.label,
      date: chosenDate,
      timeLabel: nextTimeLabel,
      amount: signedAmount,
      type: isSavingEdit ? "saving" : type,
      tone: isSavingEdit ? initialTransaction.tone : foundCategory.tone,
    };

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const result = isEditMode
        ? await onUpdateTransaction?.(transactionData)
        : await onAddTransaction?.(transactionData);

      if (result?.error) {
        setErrorMsg(result.error.message || "Gagal menyimpan transaksi.");
        return;
      }

      onClose();
    } catch (error) {
      setErrorMsg(error.message || "Terjadi kesalahan saat menyimpan transaksi.");
    } finally {
      setIsSubmitting(false);
    }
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
            disabled={isSubmitting}
            aria-label="Tutup modal"
            className="rounded-full p-1.5 text-brand-muted transition-colors hover:bg-brand-bg hover:text-brand-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <TransactionForm
          isEditMode={isEditMode}
          isSavingEdit={isSavingEdit}
          isSubmitting={isSubmitting}
          type={type}
          title={title}
          amount={amount}
          trxDate={trxDate}
          categoryLabel={categoryLabel}
          errorMsg={errorMsg}
          onTypeChange={handleTypeChange}
          onTitleChange={handleTitleChange}
          onAmountChange={handleAmountChange}
          onDateChange={handleDateChange}
          onCategoryChange={handleCategoryChange}
          onSubmit={handleSubmit}
          onClose={handleClose}
        />
      </div>
    </div>
  );
}
