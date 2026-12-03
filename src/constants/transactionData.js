function toLocalIsoDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const currentMonthLabel = new Date().toLocaleDateString("id-ID", {
  month: "long",
  year: "numeric",
});

export const TRANSACTION_SUMMARY = {
  periodLabel: currentMonthLabel.charAt(0).toUpperCase() + currentMonthLabel.slice(1),
  totalCountLabel: "0 Transaksi",
  defaultFilter: "Bulan ini",
  monthlyIncome: 0,
  monthlyExpense: 0,
};

export const TRANSACTION_CATEGORIES = [
  { label: "Makanan", type: "expense", tone: "orange" },
  { label: "Pemasukan", type: "income", tone: "green" },
  { label: "Sekolah", type: "expense", tone: "blue" },
  { label: "Hiburan", type: "expense", tone: "purple" },
  { label: "Belanja", type: "expense", tone: "pink" },
];

export const INITIAL_TRANSACTIONS = [
  {
    id: "trx-1",
    title: "Jajan di Kantin",
    category: "Makanan",
    date: toLocalIsoDate(0),
    timeLabel: "Hari ini, 10:24",
    amount: -18000,
    tone: "orange",
  },
  {
    id: "trx-2",
    title: "Uang Saku Mingguan",
    category: "Pemasukan",
    date: toLocalIsoDate(0),
    timeLabel: "Hari ini, 07:10",
    amount: 150000,
    tone: "green",
  },
  {
    id: "trx-3",
    title: "Beli alat tulis",
    category: "Sekolah",
    date: toLocalIsoDate(-1),
    timeLabel: "Kemarin, 15:30",
    amount: -32500,
    tone: "blue",
  },
  {
    id: "trx-4",
    title: "Top up game",
    category: "Hiburan",
    date: toLocalIsoDate(-4),
    timeLabel: "4 hari lalu, 19:45",
    amount: -25000,
    tone: "purple",
  },
  {
    id: "trx-5",
    title: "Beli tote bag",
    category: "Belanja",
    date: toLocalIsoDate(-12),
    timeLabel: "12 hari lalu, 16:20",
    amount: -45000,
    tone: "pink",
  },
];
