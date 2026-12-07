import { supabase } from "../lib/supabaseClient";

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function useSavings({
  userId,
  transactions,
  targets,
  updateTransaction,
  deleteTransaction,
  deleteTarget,
  refreshTransactions,
  refreshTargets,
}) {
  // Membuat target beserta tabungan awal
  async function createTargetWithInitialSaving(newTarget) {
    if (!userId || !newTarget) {
      return { error: new Error("User atau data target tidak ditemukan.") };
    }

    const initialSaved = Number(newTarget.savedAmount) || 0;

    const { data, error } = await supabase.rpc("create_target_with_initial_saving", {
      p_title: newTarget.title,
      p_target_amount: Number(newTarget.targetAmount),
      p_deadline_date: newTarget.deadlineDate || null,
      p_tone: newTarget.tone || "forest",
      p_initial_saved: initialSaved,
      p_initial_date: initialSaved > 0 ? newTarget.lastSavedDate || getTodayIsoDate() : null,
    });

    if (error) {
      return { error };
    }

    const refreshResults = await Promise.all([refreshTransactions(), refreshTargets()]);

    const refreshError = refreshResults.find((result) => result?.error)?.error;

    return {
      data,
      error: null,
      refreshError: refreshError || null,
    };
  }

  // Menambahkan tabungan ke target
  async function depositToTarget(targetId, addedAmount, depositDate) {
    if (!userId || !targetId) {
      return { error: new Error("Target tabungan tidak ditemukan.") };
    }

    const target = targets.find((item) => item.id === targetId);

    if (!target) {
      return { error: new Error("Target tabungan tidak ditemukan.") };
    }

    const amount = Number(addedAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return { error: new Error("Nominal tabungan harus lebih dari 0.") };
    }

    const { data, error } = await supabase.rpc("deposit_to_target", {
      p_target_id: targetId,
      p_amount: amount,
      p_date: depositDate || getTodayIsoDate(),
    });

    if (error) {
      return { error };
    }

    const refreshResult = await refreshTransactions();

    return {
      data,
      error: null,
      refreshError: refreshResult?.error || null,
    };
  }

  // Mengedit informasi target sekaligus menyesuaikan tabungannya
  async function editTarget(updatedTarget) {
    if (!userId || !updatedTarget?.id) {
      return { error: new Error("Data target tidak valid.") };
    }

    const { data, error } = await supabase.rpc("update_target_with_adjustment", {
      p_target_id: updatedTarget.id,
      p_title: updatedTarget.title,
      p_target_amount: Number(updatedTarget.targetAmount),
      p_deadline_date: updatedTarget.deadlineDate || null,
      p_tone: updatedTarget.tone || "forest",
      p_saved_amount: Number(updatedTarget.savedAmount) || 0,
      p_adjustment_date: getTodayIsoDate(),
    });

    if (error) {
      return { error };
    }

    const refreshResults = await Promise.all([refreshTransactions(), refreshTargets()]);

    const refreshError = refreshResults.find((result) => result?.error)?.error;

    return {
      data,
      error: null,
      refreshError: refreshError || null,
    };
  }

  // Mengedit transaksi biasa maupun transaksi tabungan
  async function editTransaction(updatedTransaction) {
    const originalTransaction = transactions.find((item) => item.id === updatedTransaction?.id);

    if (!originalTransaction) {
      return { error: new Error("Transaksi tidak ditemukan.") };
    }

    // Transaksi biasa tetap menggunakan updateTransaction
    if (originalTransaction.type !== "saving") {
      return updateTransaction(updatedTransaction);
    }

    // Transaksi tabungan harus melalui RPC
    if (!originalTransaction.targetId) {
      return { error: new Error("Target transaksi tabungan tidak ditemukan.") };
    }

    const { data, error } = await supabase.rpc("update_saving_transaction", {
      p_transaction_id: originalTransaction.id,
      p_title: updatedTransaction.title,
      p_amount: Math.abs(Number(updatedTransaction.amount)),
      p_date: updatedTransaction.date || getTodayIsoDate(),
      p_tone: "forest",
    });

    if (error) {
      return { error };
    }

    const refreshResult = await refreshTransactions();

    return {
      data,
      error: null,
      refreshError: refreshResult?.error || null,
    };
  }

  // Menghapus transaksi
  async function removeTransaction(transactionId) {
    if (!transactionId) {
      return { error: new Error("ID transaksi tidak valid.") };
    }

    return deleteTransaction(transactionId);
  }

  // Menghapus target beserta transaksi tabungannya
  async function removeTarget(targetId) {
    if (!targetId) {
      return { error: new Error("ID target tidak valid.") };
    }

    const result = await deleteTarget(targetId);

    if (result?.error) {
      return result;
    }

    const refreshResult = await refreshTransactions();

    return {
      error: null,
      refreshError: refreshResult?.error || null,
    };
  }

  return {
    createTargetWithInitialSaving,
    depositToTarget,
    editTarget,
    editTransaction,
    removeTransaction,
    removeTarget,
  };
}
