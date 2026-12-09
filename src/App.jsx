import { useEffect, useState } from "react";
import useAppModals from "./hooks/useAppModals";
import useAppOperations from "./hooks/useAppOperations";
import useAuth from "./hooks/useAuth";
import useFinancialSettings from "./hooks/useFinancialSettings";
import useProfile from "./hooks/useProfile";
import SplashScreen from "./components/splash/SplashScreen";
import LoginPage from "./pages/LoginPage";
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

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [activeTab]);

  const [theme, setTheme] = useLocalStorage(THEME_STORAGE_KEY, "light");
  const isDarkMode = theme === "dark";

  const [operationError, setOperationError] = useState("");

  // Mengelola modal transaksi dan target
  const {
    transactionModalState,
    targetModalState,
    handleOpenTransactionModal,
    handleOpenEditTransactionModal,
    handleCloseTransactionModal,
    handleOpenCreateTargetModal,
    handleOpenEditTargetModal,
    handleOpenDepositModal,
    handleCloseTargetModal,
  } = useAppModals(setOperationError);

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

  // Mengelola seluruh operasi keuangan
  const {
    handleAddTransaction,
    handleUpdateTransaction,
    handleDeleteTransaction,
    handleCreateTarget,
    handleUpdateTarget,
    handleDepositTarget,
    handleDeleteTarget,
    handleUpdateFinancialSettings,
    handleResetFinances,
  } = useAppOperations({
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
      <LoginPage
        onGoogleLogin={auth.signInWithGoogle}
        onGuestLogin={auth.signInAsGuest}
        isSigningIn={auth.isSigningIn}
        isSigningInGoogle={auth.isSigningInGoogle}
        authError={auth.authError}
        accountDeleted={auth.accountDeleted}
      />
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
          isDarkMode={isDarkMode}
          onSetTheme={setTheme}
          onSignOut={auth.signOut}
          isSigningOut={auth.isSigningOut}
          onDeleteAccount={auth.deleteAccount}
          isDeletingAccount={auth.isDeletingAccount}
          isAnonymous={auth.isAnonymous}
          isGoogleUser={auth.isGoogleUser}
          onLinkGoogle={auth.linkGoogleIdentity}
          isLinkingGoogle={auth.isLinkingGoogle}
          authError={auth.authError}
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
