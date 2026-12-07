import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { INITIAL_TRANSACTIONS, TRANSACTION_SUMMARY } from "../constants/transactionData";
import TransactionSummary from "../components/transaction/TransactionSummary";
import TransactionList from "../components/transaction/TransactionList";

const FILTER_CYCLE = ["Bulan ini", "Minggu ini", "Hari ini"];

const MONTH_OPTIONS = [
  { value: "0", label: "Januari" },
  { value: "1", label: "Februari" },
  { value: "2", label: "Maret" },
  { value: "3", label: "April" },
  { value: "4", label: "Mei" },
  { value: "5", label: "Juni" },
  { value: "6", label: "Juli" },
  { value: "7", label: "Agustus" },
  { value: "8", label: "September" },
  { value: "9", label: "Oktober" },
  { value: "10", label: "November" },
  { value: "11", label: "Desember" },
];

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function resolveTransactionDate(item) {
  if (item?.date && /^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
    return item.date;
  }

  const label = String(item?.timeLabel || "").toLowerCase();
  if (label.includes("kemarin")) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const y = yesterday.getFullYear();
    const m = String(yesterday.getMonth() + 1).padStart(2, "0");
    const d = String(yesterday.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  return getTodayIsoDate();
}

function parseIsoDateToLocalStart(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year || 1970, (month || 1) - 1, day || 1);
}

function isWithinPeriod(isoDate, activeFilter, selectedMonth, selectedYear, now) {
  const trxDate = parseIsoDateToLocalStart(isoDate);

  if (selectedMonth !== "all" || selectedYear !== "all") {
    const matchMonth = selectedMonth === "all" || trxDate.getMonth() === Number(selectedMonth);
    const matchYear = selectedYear === "all" || trxDate.getFullYear() === Number(selectedYear);
    return matchMonth && matchYear;
  }

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (activeFilter === "Hari ini") {
    return trxDate.getTime() === todayStart.getTime();
  }

  if (activeFilter === "Minggu ini") {
    const dayOfWeek = todayStart.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const weekStart = new Date(todayStart);
    weekStart.setDate(todayStart.getDate() - diffToMonday);
    return trxDate.getTime() >= weekStart.getTime() && trxDate.getTime() <= todayStart.getTime();
  }

  return trxDate.getFullYear() === now.getFullYear() && trxDate.getMonth() === now.getMonth();
}

function formatPeriodLabel(activeFilter, selectedMonth, selectedYear, now) {
  if (selectedMonth !== "all" || selectedYear !== "all") {
    const monthLabel =
      selectedMonth === "all" ? "Semua Bulan" : (MONTH_OPTIONS.find((m) => m.value === selectedMonth)?.label ?? "");
    const yearLabel = selectedYear === "all" ? "Semua Tahun" : selectedYear;
    return `${monthLabel} ${yearLabel}`.trim();
  }

  if (activeFilter === "Hari ini") {
    return `Hari ini · ${now.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`;
  }

  if (activeFilter === "Minggu ini") {
    return "Minggu ini";
  }

  const monthText = now.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
  return monthText.charAt(0).toUpperCase() + monthText.slice(1);
}

export default function TransactionPage({
  transactions = INITIAL_TRANSACTIONS,
  onOpenTransactionModal,
  onDeleteTransaction,
  onEditTransaction,
}) {
  const nowInitial = new Date();
  const [activeFilter, setActiveFilter] = useState(
    FILTER_CYCLE.includes(TRANSACTION_SUMMARY.defaultFilter) ? TRANSACTION_SUMMARY.defaultFilter : "Bulan ini",
  );
  const [selectedMonth, setSelectedMonth] = useState(String(nowInitial.getMonth()));
  const [selectedYear, setSelectedYear] = useState(String(nowInitial.getFullYear()));

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = new Set([currentYear - 1, currentYear, currentYear + 1]);
    for (const trx of transactions) {
      const d = parseIsoDateToLocalStart(resolveTransactionDate(trx));
      years.add(d.getFullYear());
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [transactions]);

  function handleToggleFilter() {
    setSelectedMonth("all");
    setSelectedYear("all");
    setActiveFilter((prev) => {
      const currentIdx = FILTER_CYCLE.indexOf(prev);
      const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % FILTER_CYCLE.length;
      return FILTER_CYCLE[nextIdx];
    });
  }

  const { filteredTransactions, computedSummary } = useMemo(() => {
    const now = new Date();

    const sorted = transactions
      .map((item, idx) => {
        const resolvedDate = resolveTransactionDate(item);
        return {
          item: { ...item, date: resolvedDate },
          orderIndex: idx,
          timestamp: parseIsoDateToLocalStart(resolvedDate).getTime(),
        };
      })
      .sort((a, b) => {
        if (b.timestamp !== a.timestamp) {
          return b.timestamp - a.timestamp;
        }
        return a.orderIndex - b.orderIndex;
      })
      .map((entry) => entry.item);

    const visibleItems = sorted.filter((item) =>
      isWithinPeriod(item.date, activeFilter, selectedMonth, selectedYear, now),
    );

    const periodIncome = visibleItems
      .filter((t) => t.type === "income")
      .reduce((acc, cur) => acc + Number(cur.amount || 0), 0);

    const periodExpense = visibleItems
      .filter((t) => t.type === "expense")
      .reduce((acc, cur) => acc + Math.abs(Number(cur.amount || 0)), 0);

    return {
      filteredTransactions: visibleItems,
      computedSummary: {
        ...TRANSACTION_SUMMARY,
        periodLabel: formatPeriodLabel(activeFilter, selectedMonth, selectedYear, now),
        totalCountLabel: `${visibleItems.length} Transaksi`,
        monthlyIncome: periodIncome,
        monthlyExpense: periodExpense,
      },
    };
  }, [transactions, activeFilter, selectedMonth, selectedYear]);

  return (
    <main className="mx-auto max-w-6xl min-h-screen px-4 pt-6 pb-28 sm:px-6 sm:pt-8 lg:px-8 md:pb-12">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-brand-forest uppercase">Uang Jajan</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">Transaksi</h1>
          <p className="mt-1 text-sm text-brand-muted">Semua pemasukan dan pengeluaran dalam satu tempat.</p>
        </div>

        <button
          type="button"
          onClick={onOpenTransactionModal}
          aria-label="Tambah transaksi"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-lime text-brand-forest shadow-xs transition-opacity hover:opacity-90 sm:h-auto sm:w-auto sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm sm:font-semibold cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Tambah transaksi</span>
        </button>
      </div>

      <section
        aria-label="Ringkasan dan riwayat transaksi"
        className="rounded-3xl border border-gray-100 bg-brand-surface p-6 shadow-xs lg:p-7"
      >
        <TransactionSummary
          summary={computedSummary}
          activeFilter={activeFilter}
          onToggleFilter={handleToggleFilter}
          selectedMonth={selectedMonth}
          onChangeMonth={setSelectedMonth}
          monthOptions={MONTH_OPTIONS}
          selectedYear={selectedYear}
          onChangeYear={setSelectedYear}
          yearOptions={yearOptions}
        />
        <TransactionList
          items={filteredTransactions}
          onEditItem={onEditTransaction}
          onDeleteItem={onDeleteTransaction}
        />
      </section>
    </main>
  );
}
