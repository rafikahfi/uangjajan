import { supabase } from "./lib/supabaseClient";
import { useEffect, useState } from "react";
import useAuth from "./hooks/useAuth";
import useFinancialSettings from "./hooks/useFinancialSettings";
import useProfile from "./hooks/useProfile";
import SplashScreen from "./components/splash/SplashScreen";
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

const THEME_STORAGE_KEY = "uangjajan_theme_v1";

export default function App() {
  const auth = useAuth();

  const {
    financialSettings,
    isLoading: isFinancialSettingsLoading,
    settingsError,
    updateFinancialSettings,
    updateReminderStartDate,
    refreshFinancialSettings,
  } = useFinancialSettings(auth.user);

  const [isSplashVisible, setIsSplashVisible] = useState(
    () => sessionStorage.getItem("uangjajan_splash_shown") !== "true",
  );

  useEffect(() => {
    if (!isSplashVisible) return;

    const timer = setTimeout(() => {
      sessionStorage.setItem("uangjajan_splash_shown", "true");
      setIsSplashVisible(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, [isSplashVisible]);

  // Mengambil profil dari Supabase
  const {
    profile,
    isLoading: isProfileLoading,
    profileError,
    updateProfile,
    uploadAvatar,
    removeAvatar,
    refreshProfile,
  } = useProfile(auth.user);

  // State lokal yang belum dimigrasikan ke Supabase
  const [activeTab, setActiveTab] = useLocalStorage(ACTIVE_TAB_STORAGE_KEY, "beranda");

  const [theme, setTheme] = useLocalStorage(THEME_STORAGE_KEY, "light");
  const isDarkMode = theme === "dark";

  const [operationError, setOperationError] = useState("");

  const periodStartDay = financialSettings?.periodStartDay ?? 27;

  const openingBalance = financialSettings?.openingBalance ?? 0;

  // Mengambil transaksi dari Supabase
  const {
    transactions,
    isLoading: isTransactionsLoading,
    error: transactionsError,
    refreshTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactions(auth.user?.id);

  // Mengambil target dari Supabase
  const {
    targets,
    isLoading: isTargetsLoading,
    error: targetsError,
    refreshTargets,
    deleteTarget,
  } = useTargets(auth.user?.id, transactions);

  // Mengelola seluruh proses tabungan
  const {
    createTargetWithInitialSaving,
    depositToTarget,
    editTarget,
    editTransaction,
    removeTransaction,
    removeTarget,
  } = useSavings({
    userId: auth.user?.id,
    transactions,
    targets,
    updateTransaction,
    deleteTransaction,
    deleteTarget,
    refreshTransactions,
    refreshTargets,
  });

  // Notifikasi
  const { notifications, unreadCount, markNotificationAsRead, markAllNotificationsAsRead } = useNotifications(
    transactions,
    targets,
    periodStartDay,
    auth.user?.id,
    financialSettings?.reminderStartDate,
    updateReminderStartDate,
    !isTransactionsLoading && !isTargetsLoading && !isFinancialSettingsLoading,
  );

  // Modal transaksi
  const [transactionModalState, setTransactionModalState] = useState({
    isOpen: false,
    mode: "create",
    transaction: null,
  });

  // Modal target
  const [targetModalState, setTargetModalState] = useState({
    isOpen: false,
    mode: "create",
    target: null,
  });

  // Menangani error operasi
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

  // Transaction modal handlers
  function handleOpenTransactionModal() {
    setOperationError("");

    setTransactionModalState({
      isOpen: true,
      mode: "create",
      transaction: null,
    });
  }

  function handleOpenEditTransactionModal(targetTransaction) {
    if (!targetTransaction) return;

    setOperationError("");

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

  async function handleAddTransaction(newTransaction) {
    const result = await addTransaction(newTransaction);

    if (!handleOperationResult(result)) return result;

    setActiveTab("transaksi");
    return result;
  }

  async function handleUpdateTransaction(updatedTransaction) {
    const result = await editTransaction(updatedTransaction);
    handleOperationResult(result);
    return result;
  }

  async function handleDeleteTransaction(transactionId) {
    const result = await removeTransaction(transactionId);
    handleOperationResult(result);
    return result;
  }

  // Target modal handlers
  function handleOpenCreateTargetModal() {
    setOperationError("");

    setTargetModalState({
      isOpen: true,
      mode: "create",
      target: null,
    });
  }

  function handleOpenEditTargetModal(targetItem) {
    if (!targetItem) return;

    setOperationError("");

    setTargetModalState({
      isOpen: true,
      mode: "edit",
      target: targetItem,
    });
  }

  function handleOpenDepositModal(targetItem) {
    if (!targetItem) return;

    setOperationError("");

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

  async function handleCreateTarget(newTarget) {
    const result = await createTargetWithInitialSaving(newTarget);

    if (!handleOperationResult(result)) return result;

    setActiveTab("target");
    return result;
  }

  async function handleUpdateTarget(updatedTarget) {
    const result = await editTarget(updatedTarget);
    handleOperationResult(result);
    return result;
  }

  async function handleDepositTarget(targetId, addedAmount, depositDate) {
    const result = await depositToTarget(targetId, addedAmount, depositDate);

    handleOperationResult(result);
    return result;
  }

  async function handleDeleteTarget(targetId) {
    const result = await removeTarget(targetId);
    handleOperationResult(result);
    return result;
  }

  // Mengubah pengaturan keuangan di Supabase
  async function handleUpdateFinancialSettings(updatedSettings) {
    return await updateFinancialSettings(updatedSettings);
  }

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

  if (isSplashVisible) {
    return <SplashScreen />;
  }

  // Menunggu pemeriksaan session
  if (auth.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg">
        <p className="text-sm text-brand-muted">Memeriksa sesi akun...</p>
      </div>
    );
  }

  // Belum memiliki session
  if (!auth.isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg px-5">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-brand-dark">UangJajan</h1>

          <p className="mt-3 text-sm text-brand-muted">Silakan pilih metode masuk untuk melanjutkan.</p>

          <button
            type="button"
            onClick={auth.signInWithGoogle}
            disabled={auth.isSigningInGoogle || auth.isSigningIn}
            className="mt-5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-brand-dark transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {auth.isSigningInGoogle ? "Menghubungkan ke Google..." : "Masuk dengan Google"}
          </button>

          <button
            type="button"
            onClick={auth.signInAsGuest}
            disabled={auth.isSigningIn || auth.isSigningInGoogle}
            className="mt-3 w-full rounded-xl bg-brand-forest px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {auth.isSigningIn ? "Membuat akun..." : "Masuk sebagai Guest"}
          </button>

          {auth.authError && <p className="mt-3 text-sm text-red-600">{auth.authError}</p>}
        </div>
      </div>
    );
  }

  // Menunggu data profil dan keuangan dari Supabase
  if (isProfileLoading || isTransactionsLoading || isTargetsLoading || isFinancialSettingsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg">
        <p className="text-sm text-brand-muted">Menyiapkan data akun dan keuangan...</p>
      </div>
    );
  }

  // Menangani kegagalan mengambil data
  if (profileError || transactionsError || targetsError || settingsError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg px-5">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm">
          <h1 className="text-lg font-bold text-brand-dark">Gagal memuat data</h1>

          <p className="mt-3 text-sm text-red-600">
            {profileError || transactionsError || targetsError || settingsError}
          </p>

          <button
            type="button"
            onClick={() =>
              Promise.all([refreshProfile(), refreshTransactions(), refreshTargets(), refreshFinancialSettings()])
            }
            className="mt-5 w-full rounded-xl bg-brand-forest px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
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

      {operationError && (
        <div className="mx-auto mt-4 max-w-7xl px-5">
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {operationError}
            <button type="button" onClick={() => setOperationError("")} className="ml-3 font-semibold underline">
              Tutup
            </button>
          </div>
        </div>
      )}

      {activeTab === "beranda" && (
        <HomePage
          transactions={transactions}
          targets={targets}
          activeGoal={primaryGoal}
          profile={profile}
          periodStartDay={periodStartDay}
          openingBalance={openingBalance}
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
          onDeleteTarget={handleDeleteTarget}
        />
      )}

      {activeTab === "laporan" && (
        <ReportPage
          transactions={transactions}
          targets={targets}
          periodStartDay={periodStartDay}
          openingBalance={openingBalance}
          onOpenTransactionModal={handleOpenTransactionModal}
        />
      )}

      {activeTab === "profil" && (
        <ProfilePage
          profile={profile}
          onUpdateProfile={updateProfile}
          onUploadAvatar={uploadAvatar}
          onRemoveAvatar={removeAvatar}
          financialSettings={financialSettings}
          onUpdateFinancialSettings={handleUpdateFinancialSettings}
          onResetFinances={handleResetFinances}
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
        onUpdateTarget={handleUpdateTarget}
        onDepositTarget={handleDepositTarget}
      />
    </div>
  );
}
