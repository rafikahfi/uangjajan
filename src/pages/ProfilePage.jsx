import { useEffect, useRef, useState } from "react";
import { getFinancialPeriod } from "../utils/transactionMetrics";
import ProfileInfoSection from "../components/profile/ProfileInfoSection";
import AccountStatusSection from "../components/profile/AccountStatusSection";
import AppearanceSettingsSection from "../components/profile/AppearanceSettingsSection";
import FinancialSettingsSection from "../components/profile/FinancialSettingsSection";
import AccountActionsSection from "../components/profile/AccountActionsSection";
import ProfileModals from "../components/profile/ProfileModals";
import { compressProfileImage } from "../utils/profile/profileImageUtils";

export default function ProfilePage({
  profile,
  onUpdateProfile,
  onUploadAvatar,
  onRemoveAvatar,
  financialSettings,
  onUpdateFinancialSettings,
  onResetFinances,
  isDarkMode = false,
  onSetTheme,
  onSignOut,
  isSigningOut = false,
  isAnonymous = false,
  isGoogleUser = false,
  onLinkGoogle,
  isLinkingGoogle = false,
  authError = "",
  onDeleteAccount,
  isDeletingAccount = false,
}) {
  const [userName, setUserName] = useState(() => profile?.name ?? "");
  const [photoError, setPhotoError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isRemovingPhoto, setIsRemovingPhoto] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetConfirmation, setResetConfirmation] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [isUpdatingPeriod, setIsUpdatingPeriod] = useState(false);
  const [periodError, setPeriodError] = useState("");
  const fileInputRef = useRef(null);

  const profilePhoto = profile?.photo ?? null;
  const [failedProfilePhoto, setFailedProfilePhoto] = useState("");
  const isPhotoProcessing = isUploadingPhoto || isRemovingPhoto;

  const periodStartDay = Number(financialSettings?.periodStartDay) || 27;
  const financialPeriod = getFinancialPeriod(periodStartDay);

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const [googleLinkError, setGoogleLinkError] = useState("");

  // Sinkronisasi nama setelah profil selesai dimuat
  useEffect(() => {
    let isActive = true;

    Promise.resolve().then(() => {
      if (isActive) {
        setUserName(profile?.name ?? "");
      }
    });

    return () => {
      isActive = false;
    };
  }, [profile?.name]);

  async function handlePeriodStartDayChange(event) {
    const nextPeriodStartDay = Number(event.target.value);

    setPeriodError("");
    setIsUpdatingPeriod(true);

    try {
      const result = await onUpdateFinancialSettings({
        ...financialSettings,
        periodStartDay: nextPeriodStartDay,
      });

      if (result?.error) {
        throw result.error;
      }
    } catch (error) {
      setPeriodError(error.message || "Gagal memperbarui periode keuangan.");
    } finally {
      setIsUpdatingPeriod(false);
    }
  }

  async function handleLinkGoogle() {
    if (isLinkingGoogle) return;

    setGoogleLinkError("");

    const result = await onLinkGoogle();

    if (result?.error) {
      setGoogleLinkError(result.error.message || "Gagal menghubungkan akun Google.");
    }
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];

    if (!file || isPhotoProcessing) return;

    setPhotoError("");
    setSaveMessage("");

    if (!file.type.startsWith("image/")) {
      setPhotoError("File harus berupa gambar.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Ukuran gambar maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    setIsUploadingPhoto(true);

    try {
      const compressedImage = await compressProfileImage(file);
      const result = await onUploadAvatar(compressedImage);

      if (result?.error) {
        throw result.error;
      }

      setPhotoError("");
      setSaveMessage("Foto profil berhasil diperbarui.");
    } catch (error) {
      setPhotoError(error.message || "Gagal mengunggah foto profil.");
    } finally {
      setIsUploadingPhoto(false);
      event.target.value = "";
    }
  }

  async function handleRemovePhoto() {
    if (isPhotoProcessing) return;

    setPhotoError("");
    setSaveMessage("");
    setIsRemovingPhoto(true);

    try {
      const result = await onRemoveAvatar();

      if (result?.error) {
        throw result.error;
      }

      setSaveMessage("Foto profil berhasil dihapus.");
    } catch (error) {
      setPhotoError(error.message || "Gagal menghapus foto profil.");
    } finally {
      setIsRemovingPhoto(false);
    }
  }

  async function handleSaveProfile(event) {
    event.preventDefault();

    if (isSavingProfile) return;

    const trimmedName = userName.trim();

    if (!trimmedName) {
      setSaveMessage("Nama tidak boleh kosong.");
      return;
    }

    setIsSavingProfile(true);
    setSaveMessage("");

    try {
      const result = await onUpdateProfile({
        ...profile,
        name: trimmedName,
      });

      if (result?.error) {
        throw result.error;
      }

      setUserName(trimmedName);
      setSaveMessage("Profil berhasil diperbarui.");
    } catch (error) {
      setSaveMessage(error.message || "Gagal memperbarui profil.");
    } finally {
      setIsSavingProfile(false);
    }
  }

  function handleOpenResetModal() {
    setResetConfirmation("");
    setResetMessage("");
    setIsResetModalOpen(true);
  }

  function handleCloseResetModal() {
    if (isResetting) return;

    setIsResetModalOpen(false);
    setResetConfirmation("");
    setResetMessage("");
  }

  async function handleConfirmReset() {
    if (resetConfirmation.trim() !== "RESET" || isResetting) return;

    setIsResetting(true);
    setResetMessage("");

    try {
      const result = await onResetFinances();

      if (result?.error) {
        setResetMessage(result.error.message || "Gagal mereset data keuangan.");
        return;
      }

      setIsResetModalOpen(false);
      setResetConfirmation("");
      setResetMessage("");
    } catch (error) {
      setResetMessage(error.message || "Terjadi kesalahan saat mereset data keuangan.");
    } finally {
      setIsResetting(false);
    }
  }

  function handleOpenLogoutModal() {
    setLogoutError("");
    setIsLogoutModalOpen(true);
  }

  function handleCloseLogoutModal() {
    if (isSigningOut) return;

    setIsLogoutModalOpen(false);
    setLogoutError("");
  }

  async function handleConfirmLogout() {
    if (isSigningOut) return;

    setLogoutError("");

    try {
      const result = await onSignOut();

      if (result?.error) {
        throw result.error;
      }

      setIsLogoutModalOpen(false);
    } catch (error) {
      setLogoutError(error.message || "Gagal keluar dari akun.");
    }
  }

  function handleOpenDeleteModal() {
    setDeleteConfirmation("");
    setDeleteError("");
    setIsDeleteModalOpen(true);
  }

  function handleCloseDeleteModal() {
    if (isDeletingAccount) return;

    setIsDeleteModalOpen(false);
    setDeleteConfirmation("");
    setDeleteError("");
  }

  async function handleConfirmDeleteAccount() {
    if (deleteConfirmation.trim() !== "HAPUS AKUN" || isDeletingAccount) return;

    setDeleteError("");

    try {
      const result = await onDeleteAccount();

      if (result?.error) {
        throw result.error;
      }

      setIsDeleteModalOpen(false);
      setDeleteConfirmation("");
    } catch (error) {
      setDeleteError(error.message || "Gagal menghapus akun.");
    }
  }

  const profileInitial = userName.trim().charAt(0).toUpperCase() || "T";

  return (
    <main className="mx-auto max-w-4xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 md:pb-12 lg:px-8">
      <div className="mb-7">
        <p className="text-xs font-bold tracking-wider text-brand-forest uppercase">UANG JAJAN</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">Profil</h1>
        <p className="mt-1 text-sm text-brand-muted">Atur preferensi dan pengaturan keuanganmu.</p>
      </div>

      <ProfileInfoSection
        profile={profile}
        userName={userName}
        setUserName={setUserName}
        profilePhoto={profilePhoto}
        failedProfilePhoto={failedProfilePhoto}
        setFailedProfilePhoto={setFailedProfilePhoto}
        profileInitial={profileInitial}
        isAnonymous={isAnonymous}
        fileInputRef={fileInputRef}
        isPhotoProcessing={isPhotoProcessing}
        isUploadingPhoto={isUploadingPhoto}
        isRemovingPhoto={isRemovingPhoto}
        handlePhotoChange={handlePhotoChange}
        handleRemovePhoto={handleRemovePhoto}
        photoError={photoError}
        saveMessage={saveMessage}
        setSaveMessage={setSaveMessage}
        isSavingProfile={isSavingProfile}
        handleSaveProfile={handleSaveProfile}
      />

      <AccountStatusSection
        isAnonymous={isAnonymous}
        isGoogleUser={isGoogleUser}
        isLinkingGoogle={isLinkingGoogle}
        handleLinkGoogle={handleLinkGoogle}
        googleLinkError={googleLinkError}
        authError={authError}
      />

      <AppearanceSettingsSection isDarkMode={isDarkMode} onSetTheme={onSetTheme} />

      <FinancialSettingsSection
        periodStartDay={periodStartDay}
        financialPeriod={financialPeriod}
        isUpdatingPeriod={isUpdatingPeriod}
        periodError={periodError}
        handlePeriodStartDayChange={handlePeriodStartDayChange}
      />

      <AccountActionsSection
        onOpenReset={handleOpenResetModal}
        onOpenDelete={handleOpenDeleteModal}
        onOpenLogout={handleOpenLogoutModal}
      />

      <ProfileModals
        isResetModalOpen={isResetModalOpen}
        resetConfirmation={resetConfirmation}
        setResetConfirmation={setResetConfirmation}
        resetMessage={resetMessage}
        setResetMessage={setResetMessage}
        isResetting={isResetting}
        onCloseReset={handleCloseResetModal}
        onConfirmReset={handleConfirmReset}
        isLogoutModalOpen={isLogoutModalOpen}
        logoutError={logoutError}
        isSigningOut={isSigningOut}
        onCloseLogout={handleCloseLogoutModal}
        onConfirmLogout={handleConfirmLogout}
        isDeleteModalOpen={isDeleteModalOpen}
        deleteConfirmation={deleteConfirmation}
        setDeleteConfirmation={setDeleteConfirmation}
        deleteError={deleteError}
        setDeleteError={setDeleteError}
        isDeletingAccount={isDeletingAccount}
        onCloseDelete={handleCloseDeleteModal}
        onConfirmDelete={handleConfirmDeleteAccount}
      />
    </main>
  );
}
