import { useState } from "react";
import { X } from "lucide-react";
import { formatThousandsInput, parseFormattedAmount } from "../../../utils/formatCurrency";
import { getTodayDateInput } from "./targetModalUtils";
import TargetForm from "./TargetForm";
import DepositForm from "./DepositForm";

export default function TargetModal({
  isOpen,
  mode = "create",
  selectedTarget = null,
  onClose,
  onCreateTarget,
  onUpdateTarget,
  onDepositTarget,
}) {
  const isDeposit = mode === "deposit" && Boolean(selectedTarget);
  const isEdit = mode === "edit" && Boolean(selectedTarget);

  const initialGoalNum = isEdit ? Number(selectedTarget.targetAmount) || 0 : 0;
  const initialSavedNum = isEdit ? Number(selectedTarget.savedAmount) || 0 : 0;

  const [title, setTitle] = useState(isEdit ? selectedTarget.title || "" : "");
  const [targetAmount, setTargetAmount] = useState(
    initialGoalNum > 0 ? formatThousandsInput(String(initialGoalNum)) : "",
  );
  const [initialSaved, setInitialSaved] = useState(
    isEdit && initialSavedNum > 0 ? formatThousandsInput(String(initialSavedNum)) : "",
  );
  const [deadlineDate, setDeadlineDate] = useState(isEdit ? selectedTarget.deadlineDate || "" : "");
  const [tone, setTone] = useState(isEdit ? selectedTarget.tone || "forest" : "forest");
  const [depositAmount, setDepositAmount] = useState("");
  const [depositDate, setDepositDate] = useState(getTodayDateInput);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  function resetAndClose() {
    if (isSubmitting) return;

    setTitle("");
    setTargetAmount("");
    setInitialSaved("");
    setDeadlineDate("");
    setTone("forest");
    setDepositAmount("");
    setDepositDate(getTodayDateInput());
    setErrorMsg("");
    onClose();
  }

  function handleFieldChange(setter, value) {
    setter(value);

    if (errorMsg) {
      setErrorMsg("");
    }
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();

    if (isSubmitting) return;

    const cleanTitle = title.trim();
    const goalValue = parseFormattedAmount(targetAmount);
    const savedValue = parseFormattedAmount(initialSaved);
    const today = getTodayDateInput();

    if (!cleanTitle) {
      setErrorMsg("Isi nama target tabungan dulu.");
      return;
    }

    if (!goalValue || goalValue <= 0) {
      setErrorMsg("Target dana harus lebih dari 0.");
      return;
    }

    if (savedValue < 0) {
      setErrorMsg("Tabungan awal tidak boleh negatif.");
      return;
    }

    if (savedValue > goalValue) {
      setErrorMsg("Tabungan awal tidak boleh lebih besar daripada target dana.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const result = await onCreateTarget?.({
        id: `tgt-${Date.now()}`,
        title: cleanTitle,
        savedAmount: savedValue,
        targetAmount: goalValue,
        deadlineDate: deadlineDate || "",
        lastSavedDate: savedValue > 0 ? today : "",
        tone,
      });

      if (result?.error) {
        setErrorMsg(result.error.message || "Gagal membuat target tabungan.");
        return;
      }

      resetAndClose();
    } catch (error) {
      setErrorMsg(error.message || "Terjadi kesalahan saat membuat target.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEditSubmit(e) {
    e.preventDefault();

    if (isSubmitting) return;
    if (!selectedTarget) return;

    const cleanTitle = title.trim();
    const goalValue = parseFormattedAmount(targetAmount);
    const savedValue = parseFormattedAmount(initialSaved);

    if (!cleanTitle) {
      setErrorMsg("Isi nama target tabungan dulu.");
      return;
    }

    if (!goalValue || goalValue <= 0) {
      setErrorMsg("Target dana harus lebih dari 0.");
      return;
    }

    if (savedValue < 0) {
      setErrorMsg("Tabungan terkumpul tidak boleh negatif.");
      return;
    }

    if (savedValue > goalValue) {
      setErrorMsg("Tabungan terkumpul tidak boleh lebih besar daripada target dana.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const result = await onUpdateTarget?.({
        ...selectedTarget,
        title: cleanTitle,
        targetAmount: goalValue,
        savedAmount: savedValue,
        deadlineDate: deadlineDate || "",
        tone,
      });

      if (result?.error) {
        setErrorMsg(result.error.message || "Gagal memperbarui target.");
        return;
      }

      resetAndClose();
    } catch (error) {
      setErrorMsg(error.message || "Terjadi kesalahan saat memperbarui target.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDepositSubmit(e) {
    e.preventDefault();

    if (isSubmitting) return;
    if (!selectedTarget) return;

    const addValue = parseFormattedAmount(depositAmount);

    if (!addValue || addValue <= 0) {
      setErrorMsg("Nominal tabungan harus lebih dari 0.");
      return;
    }

    const currentSaved = Number(selectedTarget.savedAmount) || 0;
    const goalCap = Number(selectedTarget.targetAmount) || 0;
    const remainingAmount = goalCap - currentSaved;

    if (addValue > remainingAmount) {
      setErrorMsg(`Nominal tabungan melebihi sisa target. Maksimal Rp${remainingAmount.toLocaleString("id-ID")}.`);
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const result = await onDepositTarget?.(selectedTarget.id, addValue, depositDate || getTodayDateInput());

      if (result?.error) {
        setErrorMsg(result.error.message || "Gagal menyimpan tabungan.");
        return;
      }

      resetAndClose();
    } catch (error) {
      setErrorMsg(error.message || "Terjadi kesalahan saat menyimpan tabungan.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const modalHeading = isDeposit
    ? `Nabung — ${selectedTarget.title}`
    : isEdit
      ? `Edit target — ${selectedTarget.title}`
      : "Buat target baru";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="target-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-brand-surface p-6 shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <h2 id="target-modal-title" className="text-lg font-bold text-brand-dark">
            {modalHeading}
          </h2>

          <button
            type="button"
            onClick={resetAndClose}
            disabled={isSubmitting}
            aria-label="Tutup modal target"
            className="rounded-full p-1.5 text-brand-muted transition-colors hover:bg-brand-bg hover:text-brand-dark disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isDeposit ? (
          <DepositForm
            selectedTarget={selectedTarget}
            depositAmount={depositAmount}
            setDepositAmount={setDepositAmount}
            depositDate={depositDate}
            setDepositDate={setDepositDate}
            errorMsg={errorMsg}
            onFieldChange={handleFieldChange}
            onSubmit={handleDepositSubmit}
            onClose={resetAndClose}
            formatThousandsInput={formatThousandsInput}
            isSubmitting={isSubmitting}
          />
        ) : (
          <TargetForm
            isEdit={isEdit}
            title={title}
            setTitle={setTitle}
            targetAmount={targetAmount}
            setTargetAmount={setTargetAmount}
            initialSaved={initialSaved}
            setInitialSaved={setInitialSaved}
            deadlineDate={deadlineDate}
            setDeadlineDate={setDeadlineDate}
            tone={tone}
            setTone={setTone}
            errorMsg={errorMsg}
            onFieldChange={handleFieldChange}
            onSubmit={isEdit ? handleEditSubmit : handleCreateSubmit}
            onClose={resetAndClose}
            formatThousandsInput={formatThousandsInput}
            isSubmitting={isSubmitting}
          />
        )}
      </div>
    </div>
  );
}
