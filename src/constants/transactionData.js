export const TRANSACTION_SUMMARY = {
  periodLabel: "November 2026",
  totalCountLabel: "24 Transaksi",
  defaultFilter: "Bulan ini",
  monthlyIncome: 850000,
  monthlyExpense: 462500,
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
    timeLabel: "Hari ini, 10:24",
    amount: -18000,
    tone: "orange",
  },
  {
    id: "trx-2",
    title: "Uang Saku Mingguan",
    category: "Pemasukan",
    timeLabel: "Hari ini, 07:10",
    amount: 150000,
    tone: "green",
  },
  {
    id: "trx-3",
    title: "Beli alat tulis",
    category: "Sekolah",
    timeLabel: "Kemarin, 15:30",
    amount: -32500,
    tone: "blue",
  },
  {
    id: "trx-4",
    title: "Top up game",
    category: "Hiburan",
    timeLabel: "12 Jun, 19:45",
    amount: -25000,
    tone: "purple",
  },
  {
    id: "trx-5",
    title: "Beli tote bag",
    category: "Belanja",
    timeLabel: "10 Jun, 16:20",
    amount: -45000,
    tone: "pink",
  },
];
