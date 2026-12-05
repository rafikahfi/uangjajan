import { INITIAL_TRANSACTIONS } from "../constants/transactionData";
import useLocalStorage from "./useLocalStorage";

const TRX_STORAGE_KEY = "uangjajan_transactions_v2";

export default function useTransactions() {
  const [transactions, setTransactions] = useLocalStorage(TRX_STORAGE_KEY, INITIAL_TRANSACTIONS);

  function addTransaction(newTransaction) {
    setTransactions((prev) => [newTransaction, ...prev]);
  }

  function updateTransaction(updatedTransaction) {
    if (!updatedTransaction?.id) return;

    setTransactions((prev) =>
      prev.map((item) => (item.id === updatedTransaction.id ? { ...item, ...updatedTransaction } : item)),
    );
  }

  function deleteTransaction(transactionId) {
    if (!transactionId) return;

    setTransactions((prev) => prev.filter((item) => item.id !== transactionId));
  }

  function deleteTransactionsByTargetId(targetId) {
    if (!targetId) return;

    setTransactions((prev) => prev.filter((item) => !(item.type === "saving" && item.targetId === targetId)));
  }

  return {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    deleteTransactionsByTargetId,
  };
}
