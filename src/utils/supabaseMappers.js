function formatDateLabel(dateString) {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Mengubah data transaksi Supabase menjadi format frontend
export function mapTransactionFromSupabase(transaction) {
  const date = transaction.date;

  return {
    id: transaction.id,
    title: transaction.title,
    category: transaction.category,
    amount: Number(transaction.amount),
    type: transaction.type,
    targetId: transaction.target_id,
    date,
    timeLabel: formatDateLabel(date),
    tone: transaction.tone,
    source: transaction.source,
  };
}

// Mengubah data target Supabase menjadi format frontend
export function mapTargetFromSupabase(target, transactions = []) {
  const savingTransactions = transactions.filter((item) => item.type === "saving" && item.targetId === target.id);

  const savedAmount = savingTransactions.reduce((total, item) => total - Number(item.amount || 0), 0);

  const lastSavedDate =
    savingTransactions
      .filter((item) => Number(item.amount) < 0)
      .map((item) => item.date)
      .filter(Boolean)
      .sort((a, b) => b.localeCompare(a))[0] || "";

  return {
    id: target.id,
    title: target.title,
    targetAmount: Number(target.target_amount),
    savedAmount: Math.max(0, savedAmount),
    deadlineDate: target.deadline_date || "",
    lastSavedDate,
    tone: target.tone || "forest",
  };
}

// Mengubah format transaksi frontend menjadi format Supabase
export function mapTransactionToSupabase(transaction, userId) {
  return {
    user_id: userId,
    title: transaction.title,
    category: transaction.category,
    amount: transaction.amount,
    type: transaction.type,
    target_id: transaction.targetId || null,
    date: transaction.date,
    tone: transaction.tone || null,
    source: transaction.source || "manual",
  };
}

// Mengubah format target frontend menjadi format Supabase
export function mapTargetToSupabase(target, userId) {
  return {
    user_id: userId,
    title: target.title,
    target_amount: target.targetAmount,
    deadline_date: target.deadlineDate || null,
    tone: target.tone || "forest",
  };
}
