import { Camera, ImagePlus, RefreshCcw, Save, UserRound, X } from "lucide-react";

export default function ProfileInfoSection({
  profile,
  userName,
  setUserName,
  profilePhoto,
  failedProfilePhoto,
  setFailedProfilePhoto,
  profileInitial,
  isAnonymous,
  fileInputRef,
  isPhotoProcessing,
  isUploadingPhoto,
  isRemovingPhoto,
  handlePhotoChange,
  handleRemovePhoto,
  photoError,
  saveMessage,
  setSaveMessage,
  isSavingProfile,
  handleSaveProfile,
}) {
  return (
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
            className={`text-xs font-medium ${saveMessage.includes("berhasil") ? "text-emerald-600" : "text-red-600"}`}
          >
            {saveMessage}
          </p>

          <button
            type="submit"
            disabled={isSavingProfile}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-forest px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-forest/90 disabled:cursor-not-allowed disabled:opacity-50"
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
  );
}
