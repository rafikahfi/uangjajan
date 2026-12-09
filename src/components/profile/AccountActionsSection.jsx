import { RefreshCcw, LogOut, Trash2 } from "lucide-react";

export default function AccountActionsSection({ onOpenReset, onOpenDelete, onOpenLogout }) {
  return (
    <>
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
          onClick={onOpenReset}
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
          onClick={onOpenDelete}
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
          onClick={onOpenLogout}
          className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </button>
      </section>
    </>
  );
}
