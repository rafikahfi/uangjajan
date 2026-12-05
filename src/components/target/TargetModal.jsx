import { useState } from "react";
import { X } from "lucide-react";
import { formatThousandsInput, parseFormattedAmount } from "../../utils/formatCurrency";

const TONE_OPTIONS = [
  { value: "forest", label: "Hijau Hutan" },
  { value: "orange", label: "Oranye" },
  { value: "emerald", label: "Zamrud" },
];

function getTodayDateInput() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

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

  const initialGoalNum = isEdit && selectedTarget ? Number(selectedTarget.targetAmount) || 0 : 0;
  const initialSavedNum = isEdit && selectedTarget ? Number(selectedTarget.savedAmount) || 0 : 0;

  const [title, setTitle] = useState(isEdit && selectedTarget ? selectedTarget.title || "" : "");
  const [targetAmount, setTargetAmount] = useState(
    initialGoalNum > 0 ? formatThousandsInput(String(initialGoalNum)) : "",
  );
  const [initialSaved, setInitialSaved] = useState(
    isEdit && initialSavedNum > 0 ? formatThousandsInput(String(initialSavedNum)) : "",
  );
  const [deadlineDate, setDeadlineDate] = useState(isEdit && selectedTarget ? selectedTarget.deadlineDate || "" : "");
  const [tone, setTone] = useState(isEdit && selectedTarget ? selectedTarget.tone || "forest" : "forest");
  const [depositAmount, setDepositAmount] = useState("");
  const [depositDate, setDepositDate] = useState(getTodayDateInput);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  function resetAndClose() {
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

  function handleCreateSubmit(e) {
    e.preventDefault();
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

    onCreateTarget?.({
      id: `tgt-${Date.now()}`,
      title: cleanTitle,
      savedAmount: savedValue,
      targetAmount: goalValue,
      deadlineDate: deadlineDate || "",
      lastSavedDate: savedValue > 0 ? today : "",
      tone,
    });

    resetAndClose();
  }

  function handleEditSubmit(e) {
    e.preventDefault();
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

    onUpdateTarget?.({
      ...selectedTarget,
      title: cleanTitle,
      targetAmount: goalValue,
      savedAmount: savedValue,
      deadlineDate: deadlineDate || "",
      tone,
    });

    resetAndClose();
  }

  function handleDepositSubmit(e) {
    e.preventDefault();
    if (!selectedTarget) return;

    const addValue = parseFormattedAmount(depositAmount);
    if (!addValue || addValue <= 0) {
      setErrorMsg("Nominal tabungan harus lebih dari 0.");
      return;
    }

    onDepositTarget?.(selectedTarget.id, addValue, depositDate || getTodayDateInput());
    resetAndClose();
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
            aria-label="Tutup modal target"
            className="rounded-full p-1.5 text-brand-muted transition-colors hover:bg-brand-bg hover:text-brand-dark cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isDeposit ? (
          <form onSubmit={handleDepositSubmit} className="mt-4 space-y-4">
            <p className="text-xs text-brand-muted">
              Terkumpul saat ini:{" "}
              <strong className="text-brand-dark">
                {Number(selectedTarget.savedAmount || 0).toLocaleString("id-ID")}
              </strong>{" "}
              dari{" "}
              <strong className="text-brand-dark">
                {Number(selectedTarget.targetAmount || 0).toLocaleString("id-ID")}
              </strong>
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
                onChange={(e) => {
                  setDepositAmount(formatThousandsInput(e.target.value));
                  if (errorMsg) setErrorMsg("");
                }}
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
                onChange={(e) => {
                  setDepositDate(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                className="mt-1.5 w-full rounded-xl border border-gray-200 bg-brand-surface px-3.5 py-2 text-sm text-brand-dark focus:border-brand-forest focus:outline-none"
              />
            </div>

            {errorMsg && <p className="text-xs font-semibold text-brand-coral">{errorMsg}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-xl border border-gray-200 bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-dark transition-colors hover:bg-brand-bg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-brand-lime px-4 py-2 text-xs font-semibold text-brand-forest transition-opacity hover:opacity-90 cursor-pointer"
              >
                Simpan tabungan
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={isEdit ? handleEditSubmit : handleCreateSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="target-title" className="block text-xs font-semibold text-brand-dark">
                Nama target
              </label>
              <input
                id="target-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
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
                  onChange={(e) => {
                    setTargetAmount(formatThousandsInput(e.target.value));
                    if (errorMsg) setErrorMsg("");
                  }}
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
                  onChange={(e) => {
                    setInitialSaved(formatThousandsInput(e.target.value));
                    if (errorMsg) setErrorMsg("");
                  }}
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
                  onChange={(e) => setDeadlineDate(e.target.value)}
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
                  onChange={(e) => setTone(e.target.value)}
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
                onClick={resetAndClose}
                className="rounded-xl border border-gray-200 bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-dark transition-colors hover:bg-brand-bg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-brand-lime px-4 py-2 text-xs font-semibold text-brand-forest transition-opacity hover:opacity-90 cursor-pointer"
              >
                {isEdit ? "Simpan perubahan" : "Buat target"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
