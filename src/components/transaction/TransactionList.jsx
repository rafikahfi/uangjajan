import { useState } from "react";
import { BookOpen, Gamepad2, ShoppingBag, Trash2, Utensils, Wallet, X } from "lucide-react";
import { formatRupiah } from "../../utils/formatCurrency";

const TONE_MAP = {
  orange: {
    badgeClass: "bg-orange-100 text-orange-700",
    Icon: Utensils,
  },
  green: {
    badgeClass: "bg-emerald-100 text-emerald-700",
    Icon: Wallet,
  },
  blue: {
    badgeClass: "bg-sky-100 text-sky-700",
    Icon: BookOpen,
  },
  purple: {
    badgeClass: "bg-purple-100 text-purple-700",
    Icon: Gamepad2,
  },
  pink: {
    badgeClass: "bg-pink-100 text-pink-700",
    Icon: ShoppingBag,
  },
};

export default function TransactionList({ items = [], onDeleteItem }) {
  const [pendingDeleteItem, setPendingDeleteItem] = useState(null);

  function handleConfirmDelete() {
    if (!pendingDeleteItem) return;
    onDeleteItem?.(pendingDeleteItem.id);
    setPendingDeleteItem(null);
  }

  function handleCancelDelete() {
    setPendingDeleteItem(null);
  }

  if (!items.length) {
    return <p className="mt-6 py-8 text-center text-xs text-brand-muted">Belum ada transaksi yang tercatat.</p>;
  }

  const isPendingIncome = Number(pendingDeleteItem?.amount) > 0;

  return (
    <>
      <ul aria-label="Daftar transaksi" className="mt-4 divide-y divide-gray-100">
        {items.map((item) => {
          const isIncome = item.amount > 0;
          const tone = TONE_MAP[item.tone] ?? {
            badgeClass: "bg-emerald-100 text-emerald-800",
            Icon: Wallet,
          };
          const IconComponent = tone.Icon;

          return (
            <li key={item.id} className="flex items-center justify-between gap-3 py-4 first:pt-2 last:pb-1">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tone.badgeClass}`}>
                  <IconComponent className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-brand-dark">{item.title}</p>
                  <p className="truncate text-xs text-brand-muted">
                    {item.timeLabel} · {item.category}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
                <span className={`text-sm font-bold ${isIncome ? "text-emerald-700" : "text-brand-dark"}`}>
                  {isIncome ? "+" : "-"}
                  {formatRupiah(item.amount)}
                </span>

                {onDeleteItem && (
                  <button
                    type="button"
                    onClick={() => setPendingDeleteItem(item)}
                    aria-label={`Hapus transaksi ${item.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-brand-muted transition-colors hover:bg-brand-coral/15 hover:text-brand-coral cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {pendingDeleteItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-transaction-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl border border-gray-100 bg-brand-surface p-6 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-wider text-brand-coral uppercase">Konfirmasi hapus</p>
                <h3 id="delete-transaction-title" className="mt-1 text-base font-bold text-brand-dark">
                  Hapus transaksi ini?
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCancelDelete}
                aria-label="Tutup konfirmasi hapus"
                className="rounded-full p-1.5 text-brand-muted transition-colors hover:bg-brand-bg hover:text-brand-dark cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-brand-bg px-4 py-3">
              <p className="truncate text-sm font-semibold text-brand-dark">{pendingDeleteItem.title}</p>
              <p className="mt-0.5 text-xs text-brand-muted">
                {pendingDeleteItem.category} · {pendingDeleteItem.timeLabel}
              </p>
              <p className={`mt-1.5 text-xs font-bold ${isPendingIncome ? "text-emerald-700" : "text-brand-coral"}`}>
                {isPendingIncome ? "+" : "-"}
                {formatRupiah(pendingDeleteItem.amount)}
              </p>
            </div>

            <p className="mt-3 text-xs text-brand-muted">
              Transaksi yang dihapus akan hilang dari daftar riwayat dan memperbarui perhitungan saldo.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelDelete}
                className="rounded-xl border border-gray-200 bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-dark transition-colors hover:bg-brand-bg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-xl bg-brand-coral px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
              >
                Ya, hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
