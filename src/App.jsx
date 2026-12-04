import { useEffect, useState } from "react";
import Navbar from "./components/navbar/Navbar";
import HomePage from "./pages/HomePage";
import TransactionPage from "./pages/TransactionPage";
import TargetPage from "./pages/TargetPage";
import ReportPage from "./pages/ReportPage";
import TransactionModal from "./components/transaction/TransactionModal";
import TargetModal from "./components/target/TargetModal";
import { INITIAL_TRANSACTIONS } from "./constants/transactionData";
import { INITIAL_TARGETS } from "./constants/targetData";

const TRX_STORAGE_KEY = "uangjajan_transactions_v2";
const TARGET_STORAGE_KEY = "uangjajan_targets_v1";

export default function App() {
  const [activeTab, setActiveTab] = useState("beranda");
  const [transactionModalState, setTransactionModalState] = useState({
    isOpen: false,
    mode: "create",
    transaction: null,
  });

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(TRX_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [targets, setTargets] = useState(() => {
    try {
      const saved = localStorage.getItem(TARGET_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_TARGETS;
    } catch {
      return INITIAL_TARGETS;
    }
  });

  const [targetModalState, setTargetModalState] = useState({
    isOpen: false,
    mode: "create",
    target: null,
  });

  useEffect(() => {
    try {
      localStorage.setItem(TRX_STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Abaikan jika storage penuh atau diblokir browser
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(TARGET_STORAGE_KEY, JSON.stringify(targets));
    } catch {
      // Abaikan jika storage penuh atau diblokir browser
    }
  }, [targets]);

  function handleOpenTransactionModal() {
    setTransactionModalState({
      isOpen: true,
      mode: "create",
      transaction: null,
    });
  }

  function handleOpenEditTransactionModal(targetTransaction) {
    if (!targetTransaction) return;
    setTransactionModalState({
      isOpen: true,
      mode: "edit",
      transaction: targetTransaction,
    });
  }

  function handleCloseTransactionModal() {
    setTransactionModalState((prev) => ({
      ...prev,
      isOpen: false,
    }));
  }

  function handleAddTransaction(newTransaction) {
    setTransactions((prev) => [newTransaction, ...prev]);
    setActiveTab("transaksi");
  }

  function handleUpdateTransaction(updatedTransaction) {
    if (!updatedTransaction?.id) return;
    setTransactions((prev) =>
      prev.map((item) => (item.id === updatedTransaction.id ? { ...item, ...updatedTransaction } : item)),
    );
  }

  function handleDeleteTransaction(transactionId) {
    if (!transactionId) return;
    setTransactions((prev) => prev.filter((item) => item.id !== transactionId));
  }

  function handleOpenCreateTargetModal() {
    setTargetModalState({
      isOpen: true,
      mode: "create",
      target: null,
    });
  }

  function handleOpenEditTargetModal(targetItem) {
    if (!targetItem) return;
    setTargetModalState({
      isOpen: true,
      mode: "edit",
      target: targetItem,
    });
  }

  function handleOpenDepositModal(targetItem) {
    if (!targetItem) return;
    setTargetModalState({
      isOpen: true,
      mode: "deposit",
      target: targetItem,
    });
  }

  function handleCloseTargetModal() {
    setTargetModalState((prev) => ({
      ...prev,
      isOpen: false,
    }));
  }

  function handleCreateTarget(newTarget) {
    setTargets((prev) => [...prev, newTarget]);
    setActiveTab("target");
  }

  function handleUpdateTarget(updatedTarget) {
    if (!updatedTarget?.id) return;
    setTargets((prev) => prev.map((item) => (item.id === updatedTarget.id ? { ...item, ...updatedTarget } : item)));
  }

  function handleDeleteTarget(targetId) {
    if (!targetId) return;
    setTargets((prev) => prev.filter((item) => item.id !== targetId));
  }

  function handleDepositTarget(targetId, addedAmount, depositDate) {
    setTargets((prev) =>
      prev.map((item) => {
        if (item.id !== targetId) return item;
        const currentSaved = Number(item.savedAmount) || 0;
        const goalCap = Number(item.targetAmount) || 0;
        if (goalCap > 0 && currentSaved >= goalCap) {
          return item;
        }
        const nextSaved = goalCap > 0 ? Math.min(goalCap, currentSaved + addedAmount) : currentSaved + addedAmount;
        return {
          ...item,
          savedAmount: nextSaved,
          lastSavedDate: depositDate || item.lastSavedDate || "",
        };
      }),
    );
  }

  const primaryGoal = targets[0] ?? {
    id: "fallback",
    title: "Target tabungan",
    savedAmount: 0,
    targetAmount: 1000000,
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-dark">
      <Navbar activeTab={activeTab} onSelectTab={setActiveTab} />

      {activeTab === "beranda" && (
        <HomePage
          transactions={transactions}
          targets={targets}
          activeGoal={primaryGoal}
          onNavigateTab={setActiveTab}
          onOpenTransactionModal={handleOpenTransactionModal}
          onOpenDepositModal={handleOpenDepositModal}
        />
      )}
      {activeTab === "transaksi" && (
        <TransactionPage
          transactions={transactions}
          onOpenTransactionModal={handleOpenTransactionModal}
          onEditTransaction={handleOpenEditTransactionModal}
          onDeleteTransaction={handleDeleteTransaction}
        />
      )}

      {activeTab === "target" && (
        <TargetPage
          targets={targets}
          onOpenTransactionModal={handleOpenTransactionModal}
          onOpenCreateTargetModal={handleOpenCreateTargetModal}
          onOpenEditTargetModal={handleOpenEditTargetModal}
          onOpenDepositModal={handleOpenDepositModal}
          onDeleteTarget={handleDeleteTarget}
        />
      )}
      {activeTab === "laporan" && (
        <ReportPage transactions={transactions} onOpenTransactionModal={handleOpenTransactionModal} />
      )}
      <TransactionModal
        key={`${transactionModalState.isOpen}-${transactionModalState.mode}-${transactionModalState.transaction?.id ?? "new"}`}
        isOpen={transactionModalState.isOpen}
        mode={transactionModalState.mode}
        initialTransaction={transactionModalState.transaction}
        onClose={handleCloseTransactionModal}
        onAddTransaction={handleAddTransaction}
        onUpdateTransaction={handleUpdateTransaction}
      />
      <TargetModal
        key={`${targetModalState.isOpen}-${targetModalState.mode}-${targetModalState.target?.id ?? "new"}`}
        isOpen={targetModalState.isOpen}
        mode={targetModalState.mode}
        selectedTarget={targetModalState.target}
        onClose={handleCloseTargetModal}
        onCreateTarget={handleCreateTarget}
        onUpdateTarget={handleUpdateTarget}
        onDepositTarget={handleDepositTarget}
      />
    </div>
  );
}
