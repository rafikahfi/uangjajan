import { supabase } from "../lib/supabaseClient";

export default function useAppOperations({
  setOperationError,
  setActiveTab,
  addTransaction,
  editTransaction,
  removeTransaction,
  createTargetWithInitialSaving,
  editTarget,
  depositToTarget,
  removeTarget,
  updateFinancialSettings,
  refreshTransactions,
  refreshTargets,
}) {
  // Menangani hasil operasi
  function handleOperationResult(result) {
    if (result?.error) {
      setOperationError(result.error.message || "Terjadi kesalahan.");
      return false;
    }

    if (result?.refreshError) {
      setOperationError(`Data berhasil disimpan, tetapi gagal menyegarkan tampilan: ${result.refreshError.message}`);
      return false;
    }

    setOperationError("");
    return true;
  }

  // Menambahkan transaksi
  async function handleAddTransaction(newTransaction) {
    const result = await addTransaction(newTransaction);

    if (!handleOperationResult(result)) return result;

    setActiveTab("transaksi");
    return result;
  }

  // Mengedit transaksi
  async function handleUpdateTransaction(updatedTransaction) {
    const result = await editTransaction(updatedTransaction);
    handleOperationResult(result);
    return result;
  }

  // Menghapus transaksi
  async function handleDeleteTransaction(transactionId) {
    const result = await removeTransaction(transactionId);
    handleOperationResult(result);
    return result;
  }

  // Membuat target
  async function handleCreateTarget(newTarget) {
    const result = await createTargetWithInitialSaving(newTarget);

    if (!handleOperationResult(result)) return result;

    setActiveTab("target");
    return result;
  }

  // Mengedit target
  async function handleUpdateTarget(updatedTarget) {
    const result = await editTarget(updatedTarget);
    handleOperationResult(result);
    return result;
  }

  // Menambahkan tabungan ke target
  async function handleDepositTarget(targetId, addedAmount, depositDate) {
    const result = await depositToTarget(targetId, addedAmount, depositDate);

    handleOperationResult(result);
    return result;
  }

  // Menghapus target
  async function handleDeleteTarget(targetId) {
    const result = await removeTarget(targetId);
    handleOperationResult(result);
    return result;
  }

  // Mengubah pengaturan keuangan
  async function handleUpdateFinancialSettings(updatedSettings) {
    return await updateFinancialSettings(updatedSettings);
  }

  // Mereset seluruh data keuangan
  async function handleResetFinances() {
    setOperationError("");

    const { error } = await supabase.rpc("reset_user_finances");

    if (error) {
      setOperationError(error.message || "Gagal mereset data keuangan.");
      return { error };
    }

    const refreshResults = await Promise.all([refreshTransactions(), refreshTargets()]);

    const refreshError = refreshResults.find((result) => result?.error)?.error;

    if (refreshError) {
      setOperationError(`Reset berhasil, tetapi gagal menyegarkan tampilan: ${refreshError.message}`);

      return { error: refreshError };
    }

    setOperationError("");
    return { error: null };
  }

  return {
    handleAddTransaction,
    handleUpdateTransaction,
    handleDeleteTransaction,
    handleCreateTarget,
    handleUpdateTarget,
    handleDepositTarget,
    handleDeleteTarget,
    handleUpdateFinancialSettings,
    handleResetFinances,
  };
}
