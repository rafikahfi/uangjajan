import { useMemo, useState } from "react";
import { BookOpen, Calendar, Gamepad2, Pencil, ShoppingBag, Trash2, Utensils, Wallet, X } from "lucide-react";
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

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getYesterdayIsoDate() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDaySectionHeading(dateKey) {
  const todayKey = getTodayIsoDate();
  const yesterdayKey = getYesterdayIsoDate();

  const [y, m, d] = String(dateKey || todayKey)
    .split("-")
    .map(Number);

  const dateObj = new Date(y || 1970, (m || 1) - 1, d || 1);

  const fullFormatted = dateObj.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (dateKey === todayKey) {
    return `Hari ini · ${fullFormatted}`;
  }

  if (dateKey === yesterdayKey) {
    return `Kemarin · ${fullFormatted}`;
  }

  return fullFormatted;
}

export default function TransactionList({ items = [], onEditItem, onDeleteItem }) {
  const [pendingDeleteItem, setPendingDeleteItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const groupedByDate = useMemo(() => {
    const todayKey = getTodayIsoDate();
    const map = new Map();

    for (const item of items) {
      const dateKey = item.date && /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date : todayKey;

      if (!map.has(dateKey)) {
        map.set(dateKey, {
          dateKey,
          heading: formatDaySectionHeading(dateKey),
          items: [],
          netAmount: 0,
        });
      }

      const group = map.get(dateKey);
      group.items.push(item);
      group.netAmount += Number(item.amount || 0);
    }

    return Array.from(map.values());
  }, [items]);

  async function handleConfirmDelete() {
    if (!pendingDeleteItem || isDeleting) return;

    setIsDeleting(true);

    try {
      const result = await onDeleteItem?.(pendingDeleteItem.id);

      if (result?.error) return;

      setPendingDeleteItem(null);
    } finally {
      setIsDeleting(false);
    }
  }

  function handleCancelDelete() {
    if (isDeleting) return;
    setPendingDeleteItem(null);
  }

  if (!items.length) {
    return (
      <p className="mt-6 py-8 text-center text-xs text-brand-muted">Belum ada transaksi pada periode yang dipilih.</p>
    );
  }

  const isPendingIncome = pendingDeleteItem?.type === "income";
  const isPendingSaving = pendingDeleteItem?.type === "saving";

  const pendingAmountColorClass = isPendingIncome
    ? "text-emerald-700"
    : isPendingSaving
      ? "text-brand-forest"
      : "text-brand-coral";

  return (
    <>
      <div className="mt-5 space-y-5">
        {groupedByDate.map((group) => {
          const isNetPositive = group.netAmount > 0;
          const isNetNegative = group.netAmount < 0;

          return (
            <section
              key={group.dateKey}
              aria-label={`Transaksi tanggal ${group.heading}`}
              className="rounded-2xl border border-gray-100 bg-brand-bg/50 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200/70 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-brand-forest" aria-hidden="true" />

                  <h3 className="text-xs font-bold tracking-wide text-brand-dark uppercase">{group.heading}</h3>

                  <span className="rounded-full bg-brand-surface px-2 py-0.5 text-xs font-medium text-brand-muted">
                    {group.items.length} item
                  </span>
                </div>

                <span
                  className={`text-xs font-bold ${
                    isNetPositive ? "text-emerald-700" : isNetNegative ? "text-brand-coral" : "text-brand-muted"
                  }`}
                >
                  {isNetPositive ? "+" : isNetNegative ? "-" : ""}
                  {formatRupiah(group.netAmount)}
                </span>
              </div>

              <ul aria-label={`Daftar transaksi ${group.heading}`} className="mt-2 divide-y divide-gray-100">
                {group.items.map((item) => {
                  const isIncome = item.type === "income";
                  const isSaving = item.type === "saving";

                  const tone = TONE_MAP[item.tone] ?? {
                    badgeClass: "bg-emerald-100 text-emerald-800",
                    Icon: Wallet,
                  };

                  const IconComponent = tone.Icon;

                  const amountText = `${Number(item.amount) > 0 ? "+" : "-"}${formatRupiah(item.amount)}`;

                  const amountColorClass = isIncome
                    ? "text-emerald-700"
                    : isSaving
                      ? "text-brand-forest"
                      : "text-brand-dark";

                  return (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-3.5 first:pt-2 last:pb-1">
                      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-3.5">
                        <span
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl sm:mt-0 ${tone.badgeClass}`}
                        >
                          <IconComponent className="h-4 w-4" aria-hidden="true" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-brand-dark">{item.title}</p>

                          <p className="truncate text-xs text-brand-muted">
                            {item.timeLabel} · {item.category}
                            {isSaving ? " · Tabungan" : ""}
                          </p>

                          <p className={`mt-1 text-sm font-bold sm:hidden ${amountColorClass}`}>{amountText}</p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
                        <span className={`mr-1 hidden text-sm font-bold sm:inline ${amountColorClass}`}>
                          {amountText}
                        </span>

                        {onEditItem && (
                          <button
                            type="button"
                            onClick={() => onEditItem(item)}
                            aria-label={`Edit transaksi ${item.title}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-brand-muted transition-colors hover:bg-brand-forest/10 hover:text-brand-forest"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}

                        {onDeleteItem && (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteItem(item)}
                            aria-label={`Hapus transaksi ${item.title}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-brand-muted transition-colors hover:bg-brand-coral/15 hover:text-brand-coral"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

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
                disabled={isDeleting}
                aria-label="Tutup konfirmasi hapus"
                className="cursor-pointer rounded-full p-1.5 text-brand-muted transition-colors hover:bg-brand-bg hover:text-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-brand-bg px-4 py-3">
              <p className="truncate text-sm font-semibold text-brand-dark">{pendingDeleteItem.title}</p>

              <p className="mt-0.5 text-xs text-brand-muted">
                {pendingDeleteItem.category} · {pendingDeleteItem.timeLabel}
              </p>

              {isPendingSaving && <p className="mt-1 text-xs font-medium text-brand-forest">Transaksi tabungan</p>}

              <p className={`mt-1.5 text-xs font-bold ${pendingAmountColorClass}`}>
                {Number(pendingDeleteItem.amount) > 0 ? "+" : "-"}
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
                disabled={isDeleting}
                className="cursor-pointer rounded-xl border border-gray-200 bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-dark transition-colors hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="cursor-pointer rounded-xl bg-brand-coral px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? "Menghapus..." : "Ya, hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
