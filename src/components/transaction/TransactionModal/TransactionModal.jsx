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

  function handleTitleChange(e) {
    setTitle(e.target.value);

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

        <TransactionForm
          isEditMode={isEditMode}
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
