function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatSavingDateLabel(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getLatestSavingDate(transactions, targetId) {
  return (
    transactions
      .filter(
        (item) => item.type === "saving" && item.targetId === targetId && /^\d{4}-\d{2}-\d{2}$/.test(item.date || ""),
      )
      .sort((a, b) => b.date.localeCompare(a.date))[0]?.date || ""
  );
}

function getTotalTargetSavings(transactions, targetId) {
  return transactions
    .filter((item) => item.type === "saving" && item.targetId === targetId)
    .reduce((total, item) => total + Math.abs(Number(item.amount) || 0), 0);
}

export default function useSavings({
  transactions,
  targets,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  deleteTransactionsByTargetId,
  createTarget,
  updateTarget,
  deleteTarget,
}) {
  function createTargetWithInitialSaving(newTarget) {
    createTarget(newTarget);

    const initialSaved = Number(newTarget.savedAmount) || 0;

    if (initialSaved <= 0) return;

    const transactionDate = newTarget.lastSavedDate || getTodayIsoDate();

    addTransaction({
      id: `trx-${Date.now()}`,
      title: `Tabungan awal - ${newTarget.title}`,
      category: "Tabungan",
      amount: -initialSaved,
      type: "saving",
      targetId: newTarget.id,
      date: transactionDate,
      timeLabel: formatSavingDateLabel(transactionDate),
      tone: "forest",
    });
  }

  function depositToTarget(targetId, addedAmount, depositDate) {
    const target = targets.find((item) => item.id === targetId);

    if (!target) return;

    const amount = Number(addedAmount);
    const currentSaved = getTotalTargetSavings(transactions, targetId);
    const targetAmount = Number(target.targetAmount) || 0;
    const remainingAmount = targetAmount - currentSaved;

    if (!Number.isFinite(amount) || amount <= 0 || remainingAmount <= 0 || amount > remainingAmount) {
      return;
    }

    const transactionDate = depositDate || getTodayIsoDate();

    const newTransaction = {
      id: `trx-${Date.now()}`,
      title: `Nabung - ${target.title}`,
      category: "Tabungan",
      amount: -amount,
      type: "saving",
      targetId,
      date: transactionDate,
      timeLabel: formatSavingDateLabel(transactionDate),
      tone: "forest",
    };

    const nextTransactions = [newTransaction, ...transactions];
    const nextSaved = getTotalTargetSavings(nextTransactions, targetId);

    updateTarget({
      ...target,
      savedAmount: nextSaved,
      lastSavedDate: getLatestSavingDate(nextTransactions, targetId),
    });

    addTransaction(newTransaction);
  }

  function editTransaction(updatedTransaction) {
    const originalTransaction = transactions.find((item) => item.id === updatedTransaction.id);

    if (!originalTransaction) return;

    if (originalTransaction.type !== "saving") {
      updateTransaction(updatedTransaction);
      return;
    }

    const safeTransaction = {
      ...updatedTransaction,
      type: "saving",
      category: "Tabungan",
      amount: -Math.abs(Number(updatedTransaction.amount)),
      targetId: originalTransaction.targetId,
    };

    const target = targets.find((item) => item.id === originalTransaction.targetId);

    if (!target) {
      updateTransaction(safeTransaction);
      return;
    }

    const nextTransactions = transactions.map((item) => (item.id === safeTransaction.id ? safeTransaction : item));

    const nextSaved = getTotalTargetSavings(nextTransactions, target.id);

    const targetAmount = Number(target.targetAmount) || 0;

    if (nextSaved > targetAmount) return;

    updateTarget({
      ...target,
      savedAmount: nextSaved,
      lastSavedDate: getLatestSavingDate(nextTransactions, target.id),
    });

    updateTransaction(safeTransaction);
  }

  function removeTransaction(transactionId) {
    const transaction = transactions.find((item) => item.id === transactionId);

    if (!transaction) return;

    if (transaction.type === "saving") {
      const target = targets.find((item) => item.id === transaction.targetId);

      if (target) {
        const nextTransactions = transactions.filter((item) => item.id !== transactionId);

        const nextSaved = getTotalTargetSavings(nextTransactions, target.id);

        updateTarget({
          ...target,
          savedAmount: nextSaved,
          lastSavedDate: getLatestSavingDate(nextTransactions, target.id),
        });
      }
    }

    deleteTransaction(transactionId);
  }

  // Hapus target beserta seluruh transaksi tabungan yang terhubung
  function removeTarget(targetId) {
    const target = targets.find((item) => item.id === targetId);

    if (!target) return;

    deleteTransactionsByTargetId(targetId);
    deleteTarget(targetId);
  }

  return {
    createTargetWithInitialSaving,
    depositToTarget,
    editTransaction,
    removeTransaction,
    removeTarget,
  };
}
