import { useState } from "react";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import useNotifications from "./hooks/useNotifications";
import HomePage from "./pages/HomePage";
import TransactionPage from "./pages/TransactionPage";
import TargetPage from "./pages/TargetPage";
import ReportPage from "./pages/ReportPage";
import ProfilePage from "./pages/ProfilePage";
import TransactionModal from "./components/transaction/TransactionModal/TransactionModal";
import TargetModal from "./components/target/TargetModal/TargetModal";
import useTransactions from "./hooks/useTransactions";
import useTargets from "./hooks/useTargets";
import useLocalStorage from "./hooks/useLocalStorage";
import useSavings from "./hooks/useSavings";

const ACTIVE_TAB_STORAGE_KEY = "uangjajan_active_tab";
const FINANCIAL_SETTINGS_STORAGE_KEY = "uangjajan_financial_settings_v1";
const THEME_STORAGE_KEY = "uangjajan_theme_v1";
const PROFILE_STORAGE_KEY = "uangjajan_profile_v1";

export default function App() {
  const [activeTab, setActiveTab] = useLocalStorage(ACTIVE_TAB_STORAGE_KEY, "beranda");

  const [financialSettings, setFinancialSettings] = useLocalStorage(FINANCIAL_SETTINGS_STORAGE_KEY, {
    periodStartDay: 27,
  });

  const [theme, setTheme] = useLocalStorage(THEME_STORAGE_KEY, "light");
  const isDarkMode = theme === "dark";

  const [profile, setProfile] = useLocalStorage(PROFILE_STORAGE_KEY, {
    name: "Rafi",
    photo: null,
  });

  const periodStartDay = financialSettings?.periodStartDay ?? 27;

  const { transactions, addTransaction, updateTransaction, deleteTransaction, deleteTransactionsByTargetId } =
    useTransactions();

  const { targets, createTarget, updateTarget, deleteTarget } = useTargets();

  const { createTargetWithInitialSaving, depositToTarget, editTransaction, removeTransaction, removeTarget } =
    useSavings({
      transactions,
      targets,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      deleteTransactionsByTargetId,
      createTarget,
      updateTarget,
      deleteTarget,
    });

  const { notifications, unreadCount, markNotificationAsRead, markAllNotificationsAsRead } = useNotifications(
    transactions,
    targets,
    periodStartDay,
  );

  const [transactionModalState, setTransactionModalState] = useState({
    isOpen: false,
    mode: "create",
    transaction: null,
  });

  const [targetModalState, setTargetModalState] = useState({
    isOpen: false,
    mode: "create",
    target: null,
  });

  // Transaction modal handlers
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
    addTransaction(newTransaction);
    setActiveTab("transaksi");
  }

  function handleUpdateTransaction(updatedTransaction) {
    editTransaction(updatedTransaction);
  }

  function handleDeleteTransaction(transactionId) {
    removeTransaction(transactionId);
  }

  // Target modal handlers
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
    createTargetWithInitialSaving(newTarget);
    setActiveTab("target");
  }

  function handleDepositTarget(targetId, addedAmount, depositDate) {
    depositToTarget(targetId, addedAmount, depositDate);
  }

  function handleUpdateFinancialSettings(updatedSettings) {
    setFinancialSettings(updatedSettings);
  }

  const primaryGoal = targets[0] ?? null;

  return (
    <div data-theme={theme} className="min-h-screen bg-brand-bg text-brand-dark">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        profile={profile}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkNotificationAsRead={markNotificationAsRead}
        onMarkAllNotificationsAsRead={markAllNotificationsAsRead}
      />

      {activeTab === "beranda" && (
        <HomePage
          transactions={transactions}
          targets={targets}
          activeGoal={primaryGoal}
          profile={profile}
          periodStartDay={periodStartDay}
          isDarkMode={isDarkMode}
          onSetTheme={setTheme}
          onNavigateTab={setActiveTab}
          onOpenTransactionModal={handleOpenTransactionModal}
          onOpenCreateTargetModal={handleOpenCreateTargetModal}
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
          onDeleteTarget={removeTarget}
        />
      )}

      {activeTab === "laporan" && (
        <ReportPage
          transactions={transactions}
          targets={targets}
          periodStartDay={periodStartDay}
          onOpenTransactionModal={handleOpenTransactionModal}
        />
      )}

      {activeTab === "profil" && (
        <ProfilePage
          profile={profile}
          onUpdateProfile={setProfile}
          financialSettings={financialSettings}
          onUpdateFinancialSettings={handleUpdateFinancialSettings}
        />
      )}

      <Footer activeTab={activeTab} onSelectTab={setActiveTab} onOpenTransactionModal={handleOpenTransactionModal} />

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
        onUpdateTarget={updateTarget}
        onDepositTarget={handleDepositTarget}
      />
    </div>
  );
}
