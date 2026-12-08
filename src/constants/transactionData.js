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
  { label: "Kesehatan", type: "expense", tone: "red" },
  { label: "Cicilan", type: "expense", tone: "amber" },
  { label: "Sekolah", type: "expense", tone: "blue" },
  { label: "Hiburan", type: "expense", tone: "purple" },
  { label: "Belanja", type: "expense", tone: "pink" },
];

export const INITIAL_TRANSACTIONS = [];
