import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Camera,
  ImagePlus,
  Save,
  UserRound,
  Wallet,
  X,
  RefreshCcw,
  Sun,
  Moon,
  LogOut,
  LogIn,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { getFinancialPeriod } from "../utils/transactionMetrics";

function compressProfileImage(file) {
  return new Promise((resolve, reject) => {
    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const maxDimension = 512;
      const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const context = canvas.getContext("2d");

      if (!context) {
        URL.revokeObjectURL(imageUrl);
        reject(new Error("Gagal memproses gambar."));
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      try {
        const compressedImage = canvas.toDataURL("image/jpeg", 0.8);
        URL.revokeObjectURL(imageUrl);
        resolve(compressedImage);
      } catch {
        URL.revokeObjectURL(imageUrl);
        reject(new Error("Gagal mengompres gambar."));
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      reject(new Error("Gambar tidak dapat dibaca."));
    };

    image.src = imageUrl;
  });
}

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

      <section className="overflow-hidden rounded-3xl border border-gray-100 bg-brand-surface shadow-xs">
        <div className="flex items-center gap-3 border-b border-gray-100 p-5 sm:p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-800">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>

          <div>
            <h2 className="font-bold text-brand-dark">Informasi pengguna</h2>
            <p className="mt-0.5 text-xs text-brand-muted">Kelola nama dan foto profilmu.</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-20 w-20 shrink-0">
              {profilePhoto && failedProfilePhoto !== profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Foto profil"
                  onError={() => setFailedProfilePhoto(profilePhoto)}
                  className="h-20 w-20 rounded-full border border-gray-200 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-200 text-2xl font-bold text-orange-900">
                  {profileInitial}
                </div>
              )}

              {!isAnonymous && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPhotoProcessing}
                  aria-label="Ubah foto profil"
                  className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-brand-surface bg-brand-forest text-white transition-colors hover:bg-brand-forest/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isUploadingPhoto ? (
                    <RefreshCcw className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Camera className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>

            {!isAnonymous && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPhotoProcessing}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-brand-dark transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isUploadingPhoto ? (
                    <RefreshCcw className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isUploadingPhoto ? "Mengunggah..." : "Pilih foto"}
                </button>

                {profile?.avatarPath && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={isPhotoProcessing}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isRemovingPhoto ? (
                      <RefreshCcw className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <X className="h-4 w-4" aria-hidden="true" />
                    )}
                    {isRemovingPhoto ? "Menghapus..." : "Hapus foto"}
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  disabled={isPhotoProcessing}
                  className="hidden"
                />
              </div>
            )}
          </div>

          <p className="mt-3 text-xs text-brand-muted">
            {isAnonymous
              ? "Hubungkan akun Google terlebih dahulu untuk menggunakan foto profil."
              : "Gunakan gambar maksimal 5 MB. Foto akan dikompres otomatis sebelum disimpan."}
          </p>

          {photoError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {photoError}
            </p>
          )}

          <div className="mt-6">
            <label htmlFor="profile-name" className="block text-sm font-semibold text-brand-dark">
              Nama pengguna
            </label>

            <input
              id="profile-name"
              type="text"
              value={userName}
              onChange={(event) => {
                setUserName(event.target.value);
                setSaveMessage("");
              }}
              maxLength={30}
              required
              placeholder="Masukkan namamu"
              className="mt-2 w-full rounded-xl border border-gray-200 bg-brand-surface px-4 py-3 text-sm text-brand-dark outline-none transition-colors placeholder:text-brand-muted/70 hover:border-brand-forest/40 focus:border-brand-forest"
            />
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p
              role="status"
              className={`text-xs font-medium ${
                saveMessage.includes("berhasil") ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {saveMessage}
            </p>

            <button
              type="submit"
              disabled={isSavingProfile}
              className="inline-flex w-full  cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-forest px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-forest/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSavingProfile ? (
                <>
                  <RefreshCcw className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Simpan profil
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Status Akun */}
      <section className="mt-5 rounded-3xl border border-gray-100 bg-brand-surface p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-bg text-brand-forest">
            {isAnonymous ? (
              <LogIn className="h-5 w-5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            )}
          </span>

          <div>
            <h2 className="font-bold text-brand-dark">Status akun</h2>
            <p className="mt-0.5 text-xs text-brand-muted">
              {isAnonymous
                ? "Akunmu masih menggunakan mode Guest."
                : isGoogleUser
                  ? "Akunmu sudah terhubung dengan Google."
                  : "Akunmu sudah terautentikasi."}
            </p>
          </div>
        </div>

        {isAnonymous && (
          <>
            <div className="mt-4 rounded-2xl bg-brand-bg p-4">
              <p className="text-sm font-semibold text-brand-dark">Hubungkan akun Google</p>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                Hubungkan akun Google agar akun Guest-mu memiliki akses pemulihan dan dapat digunakan di perangkat lain.
                Data keuangan dan profil yang sudah dibuat tetap menggunakan akun yang sama.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLinkGoogle}
              disabled={isLinkingGoogle}
              className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-forest px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-forest/90 disabled:cursor-not-allowed disabled:opacity-50 "
            >
              {isLinkingGoogle ? (
                <>
                  <RefreshCcw className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Menghubungkan...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Login dengan Google
                </>
              )}
            </button>
            {(googleLinkError || authError) && (
              <p role="alert" className="mt-3 text-xs font-medium text-red-600">
                {googleLinkError || authError}
              </p>
            )}
          </>
        )}

        {isGoogleUser && (
          <div className="mt-4 rounded-2xl bg-brand-bg p-4">
            <p className="text-sm font-semibold text-emerald-700">Akun Google terhubung</p>
            <p className="mt-1 text-xs leading-relaxed text-brand-muted">
              Akunmu sudah terhubung dengan Google dan dapat digunakan untuk login kembali.
            </p>
          </div>
        )}
      </section>

      {/* Pengaturan Tampilan */}
      <section className="mt-5 rounded-3xl border border-gray-100 bg-brand-surface p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-bg text-brand-forest">
            {isDarkMode ? (
              <Moon className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Sun className="h-5 w-5" aria-hidden="true" />
            )}
          </span>

          <div>
            <h2 className="font-bold text-brand-dark">Pengaturan tampilan</h2>
            <p className="mt-0.5 text-xs text-brand-muted">Sesuaikan tampilan aplikasi sesuai preferensimu.</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onSetTheme("light")}
            aria-pressed={!isDarkMode}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
              !isDarkMode
                ? "border-brand-forest bg-brand-forest text-white"
                : "border-gray-200 text-brand-muted hover:bg-brand-bg"
            }`}
          >
            <Sun className="h-4 w-4" aria-hidden="true" />
            Light Mode
          </button>

          <button
            type="button"
            onClick={() => onSetTheme("dark")}
            aria-pressed={isDarkMode}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
              isDarkMode
                ? "border-brand-forest bg-brand-forest text-white"
                : "border-gray-200 text-brand-muted hover:bg-brand-bg"
            }`}
          >
            <Moon className="h-4 w-4" aria-hidden="true" />
            Dark Mode
          </button>
        </div>
      </section>

      <section className="mt-5 rounded-3xl border border-gray-100 bg-brand-surface p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-bg text-brand-forest">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>

          <div>
            <h2 className="font-bold text-brand-dark">Pengaturan keuangan</h2>
            <p className="mt-0.5 text-xs text-brand-muted">Sesuaikan periode perhitungan keuanganmu.</p>
          </div>
        </div>

        <div className="mt-6">
          <label htmlFor="period-start-day" className="block text-sm font-semibold text-brand-dark">
            Tanggal mulai periode keuangan
          </label>

          <p className="mt-1 text-xs leading-relaxed text-brand-muted">
            Pilih tanggal yang menjadi awal periode keuangan setiap bulan. Contohnya, tanggal 27 berarti periode
            berjalan dari tanggal 27 sampai tanggal 26 bulan berikutnya.
          </p>

          <div className="mt-4">
            <select
              id="period-start-day"
              value={periodStartDay}
              onChange={handlePeriodStartDayChange}
              disabled={isUpdatingPeriod}
              className="w-full rounded-xl border border-gray-200 bg-brand-surface px-4 py-3 text-sm font-semibold text-brand-dark outline-none transition-colors hover:border-brand-forest/40 focus:border-brand-forest disabled:cursor-not-allowed disabled:opacity-60 "
            >
              {Array.from({ length: 28 }, (_, index) => index + 1).map((day) => (
                <option key={day} value={day}>
                  Tanggal {day}
                </option>
              ))}
            </select>

            {isUpdatingPeriod && <p className="mt-2 text-xs font-medium text-brand-muted">Menyimpan pengaturan...</p>}

            {periodError && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                {periodError}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-brand-bg p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-muted">
            <CalendarDays className="h-4 w-4 text-brand-forest" aria-hidden="true" />
            Periode keuangan saat ini
          </div>

          <p className="mt-2 text-lg font-bold text-brand-forest">{financialPeriod.label}</p>

          <p className="mt-1 text-xs text-brand-muted">
            Periode akan diperbarui otomatis mengikuti tanggal yang kamu pilih.
          </p>
        </div>
      </section>

      {/* Reset Keuangan */}
      <section className="mt-5 rounded-3xl border border-red-100 bg-brand-surface p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <RefreshCcw className="h-5 w-5" aria-hidden="true" />
          </span>

          <div>
            <h2 className="font-bold text-brand-dark">Reset keuangan</h2>
            <p className="mt-0.5 text-xs text-brand-muted">Mulai kembali pencatatan keuanganmu dari nol.</p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">Perhatian!</p>
          <p className="mt-1 text-xs leading-relaxed text-red-700">
            Semua transaksi, termasuk pemasukan, pengeluaran, tabungan, dan seluruh target tabungan akan dihapus secara
            permanen.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenResetModal}
          className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 "
        >
          <RefreshCcw className="h-4 w-4" aria-hidden="true" />
          Reset semua data keuangan
        </button>
      </section>

      {/* Hapus Akun */}
      <section className="mt-5 rounded-3xl border border-red-200 bg-brand-surface p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </span>

          <div>
            <h2 className="font-bold text-brand-dark">Hapus akun</h2>
            <p className="mt-0.5 text-xs text-brand-muted">Hapus akun UangJajan beserta seluruh data yang tersimpan.</p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">Perhatian!</p>
          <p className="mt-1 text-xs leading-relaxed text-red-700">
            Akun, profil, foto profil, pengaturan keuangan, seluruh transaksi, dan target tabungan akan dihapus secara
            permanen. Tindakan ini tidak dapat dibatalkan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenDeleteModal}
          className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Hapus akun secara permanen
        </button>
      </section>

      {/* Logout */}
      <section className="mt-5 rounded-3xl border border-red-100 bg-brand-surface p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </span>

          <div>
            <h2 className="font-bold text-brand-dark">Keluar dari akun</h2>
            <p className="mt-0.5 text-xs text-brand-muted">Akhiri sesi dan keluar dari akun UangJajan.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenLogoutModal}
          className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </button>
      </section>

      {/* Modal Konfirmasi Reset */}
      {isResetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleCloseResetModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-modal-title"
            className="w-full max-w-md rounded-3xl bg-brand-surface p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                <AlertTriangle className="h-6 w-6" aria-hidden="true" />
              </span>

              <button
                type="button"
                onClick={handleCloseResetModal}
                disabled={isResetting}
                aria-label="Tutup modal"
                className="rounded-lg p-2 text-brand-muted transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <h2 id="reset-modal-title" className="mt-4 text-xl font-bold text-brand-dark">
              Reset semua data keuangan?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-brand-muted">
              Tindakan ini akan menghapus seluruh transaksi pemasukan, pengeluaran, tabungan, dan semua target
              tabunganmu. Saldo awal juga akan dikembalikan menjadi Rp0.
            </p>

            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-xs font-semibold text-red-800">Data yang sudah dihapus tidak dapat dikembalikan.</p>
              <p className="mt-1 text-xs leading-relaxed text-red-700">
                Nama, foto profil, akun, dan pengaturan periode keuanganmu tetap aman.
              </p>
            </div>

            <div className="mt-5">
              <label htmlFor="reset-confirmation" className="block text-sm font-semibold text-brand-dark">
                Ketik RESET untuk melanjutkan
              </label>

              <input
                id="reset-confirmation"
                type="text"
                value={resetConfirmation}
                onChange={(event) => {
                  setResetConfirmation(event.target.value);
                  setResetMessage("");
                }}
                disabled={isResetting}
                placeholder="Ketik RESET"
                autoComplete="off"
                className="mt-2 w-full rounded-xl border border-gray-200 bg-brand-surface px-4 py-3 text-sm text-brand-dark outline-none transition-colors placeholder:text-brand-muted/70 focus:border-red-400 disabled:opacity-60"
              />
            </div>

            {resetMessage && (
              <p role="alert" className="mt-3 text-xs font-medium text-red-600">
                {resetMessage}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCloseResetModal}
                disabled={isResetting}
                className="cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-brand-dark transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleConfirmReset}
                disabled={resetConfirmation.trim() !== "RESET" || isResetting}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isResetting ? (
                  <>
                    <RefreshCcw className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Mereset data...
                  </>
                ) : (
                  "Ya, reset keuangan"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Logout */}
      {isLogoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleCloseLogoutModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-modal-title"
            className="w-full max-w-md rounded-3xl bg-brand-surface p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                <LogOut className="h-6 w-6" aria-hidden="true" />
              </span>

              <button
                type="button"
                onClick={handleCloseLogoutModal}
                disabled={isSigningOut}
                aria-label="Tutup modal"
                className="rounded-lg p-2 text-brand-muted transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <h2 id="logout-modal-title" className="mt-4 text-xl font-bold text-brand-dark">
              Yakin ingin keluar?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-brand-muted">
              Kamu akan keluar dari akun UangJajan dan diarahkan kembali ke halaman login.
            </p>

            {logoutError && (
              <p role="alert" className="mt-4 text-xs font-medium text-red-600">
                {logoutError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCloseLogoutModal}
                disabled={isSigningOut}
                className="cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-brand-dark transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleConfirmLogout}
                disabled={isSigningOut}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSigningOut ? (
                  <>
                    <RefreshCcw className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Keluar...
                  </>
                ) : (
                  <>
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Ya, Logout
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Akun */}
      {isDeleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleCloseDeleteModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            className="w-full max-w-md rounded-3xl bg-brand-surface p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                <AlertTriangle className="h-6 w-6" aria-hidden="true" />
              </span>

              <button
                type="button"
                onClick={handleCloseDeleteModal}
                disabled={isDeletingAccount}
                aria-label="Tutup modal"
                className="rounded-lg p-2 text-brand-muted transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <h2 id="delete-modal-title" className="mt-4 text-xl font-bold text-brand-dark">
              Hapus akun secara permanen?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-brand-muted">
              Kamu akan kehilangan akses ke akun UangJajan. Seluruh data profil, foto, transaksi, target tabungan, dan
              pengaturan keuangan akan dihapus secara permanen.
            </p>

            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-xs font-semibold text-red-800">Data yang sudah dihapus tidak dapat dikembalikan.</p>
              <p className="mt-1 text-xs leading-relaxed text-red-700">
                Pastikan kamu benar-benar ingin menghapus akun ini sebelum melanjutkan.
              </p>
            </div>

            <div className="mt-5">
              <label htmlFor="delete-confirmation" className="block text-sm font-semibold text-brand-dark">
                Ketik HAPUS AKUN untuk melanjutkan
              </label>

              <input
                id="delete-confirmation"
                type="text"
                value={deleteConfirmation}
                onChange={(event) => {
                  setDeleteConfirmation(event.target.value);
                  setDeleteError("");
                }}
                disabled={isDeletingAccount}
                placeholder="Ketik HAPUS AKUN"
                autoComplete="off"
                className="mt-2 w-full rounded-xl border border-gray-200 bg-brand-surface px-4 py-3 text-sm text-brand-dark outline-none transition-colors placeholder:text-brand-muted/70 focus:border-red-400 disabled:opacity-60"
              />
            </div>

            {deleteError && (
              <p role="alert" className="mt-3 text-xs font-medium text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCloseDeleteModal}
                disabled={isDeletingAccount}
                className="cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-brand-dark transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleConfirmDeleteAccount}
                disabled={deleteConfirmation.trim() !== "HAPUS AKUN" || isDeletingAccount}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeletingAccount ? (
                  <>
                    <RefreshCcw className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Menghapus akun...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Ya, hapus akun
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
