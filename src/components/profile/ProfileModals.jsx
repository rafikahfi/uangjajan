import { AlertTriangle, LogOut, RefreshCcw, Trash2, X } from "lucide-react";

export default function ProfileModals({
  isResetModalOpen,
  resetConfirmation,
  setResetConfirmation,
  resetMessage,
  setResetMessage,
  isResetting,
  onCloseReset,
  onConfirmReset,

  isLogoutModalOpen,
  logoutError,
  isSigningOut,
  onCloseLogout,
  onConfirmLogout,

  isDeleteModalOpen,
  deleteConfirmation,
  setDeleteConfirmation,
  deleteError,
  setDeleteError,
  isDeletingAccount,
  onCloseDelete,
  onConfirmDelete,
}) {
  return (
    <>
      {/* Modal Konfirmasi Reset */}
      {isResetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onCloseReset();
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
                onClick={onCloseReset}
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
                onClick={onCloseReset}
                disabled={isResetting}
                className="cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-brand-dark transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={onConfirmReset}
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
            if (event.target === event.currentTarget) onCloseLogout();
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
                onClick={onCloseLogout}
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
                onClick={onCloseLogout}
                disabled={isSigningOut}
                className="cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-brand-dark transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={onConfirmLogout}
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
            if (event.target === event.currentTarget) onCloseDelete();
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
                onClick={onCloseDelete}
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
                onClick={onCloseDelete}
                disabled={isDeletingAccount}
                className="cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-brand-dark transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={onConfirmDelete}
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
    </>
  );
}
