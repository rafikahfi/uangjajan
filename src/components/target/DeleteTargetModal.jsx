import { X } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";

export default function DeleteTargetModal({ target, saved, total, percentage, isDeleting, onClose, onConfirm }) {
  if (!target) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`delete-target-${target.id}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-sm rounded-3xl border border-gray-100 bg-brand-surface p-6 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-coral uppercase">Konfirmasi hapus</p>

            <h3 id={`delete-target-${target.id}`} className="mt-1 text-base font-bold text-brand-dark">
              Hapus target ini?
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Tutup konfirmasi hapus target"
            className="rounded-full p-1.5 text-brand-muted transition-colors hover:bg-brand-bg hover:text-brand-dark disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-brand-bg px-4 py-3">
          <p className="truncate text-sm font-semibold text-brand-dark">{target.title}</p>

          <p className="mt-0.5 text-xs text-brand-muted">
            {formatRupiah(saved)} dari {formatRupiah(total)} ({percentage}% tercapai)
          </p>
        </div>

        <p className="mt-3 text-xs text-brand-muted">
          Target yang dihapus akan dihapus dari akun beserta seluruh riwayat transaksi tabungan yang terhubung.
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl border border-gray-200 bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-dark transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-xl bg-brand-coral px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {isDeleting ? "Menghapus..." : "Ya, hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
