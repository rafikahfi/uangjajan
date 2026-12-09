import {
  getDayDifference,
  formatCurrency,
  isValidTransactionDate,
  getLatestSavingDate,
  getCategoryBucket,
  createNotification,
} from "./notificationUtils";

export function getBudgetNotifications(transactions, period, createdAt) {
  let periodIncome = 0;
  let needsExpense = 0;
  let wantsExpense = 0;

  for (const trx of transactions) {
    if (!isValidTransactionDate(trx?.date)) continue;

    if (trx.date < period.startDate || trx.date > period.endDate) {
      continue;
    }

    const amount = Number(trx.amount) || 0;

    if (trx.type === "saving") continue;

    if (amount > 0) {
      periodIncome += amount;
      continue;
    }

    if (amount >= 0) continue;

    const expense = Math.abs(amount);

    if (getCategoryBucket(trx.category) === "needs") {
      needsExpense += expense;
    } else {
      wantsExpense += expense;
    }
  }

  if (periodIncome <= 0) return [];

  const budgets = [
    {
      key: "needs",
      label: "Kebutuhan",
      expense: needsExpense,
      ratio: 0.5,
    },
    {
      key: "wants",
      label: "Keinginan",
      expense: wantsExpense,
      ratio: 0.3,
    },
  ];

  return budgets
    .filter(({ expense, ratio }) => expense >= periodIncome * ratio * 0.9)
    .map(({ key, label, expense, ratio }) => {
      const budget = periodIncome * ratio;
      const percentage = Math.round((expense / budget) * 100);

      return createNotification({
        id: `budget-${key}-${period.startDate}`,
        type: "budget",
        title: `Anggaran ${label} hampir habis`,
        message: `Pengeluaran ${label.toLowerCase()} sudah mencapai ${percentage}% dari batas ideal periode ini (${formatCurrency(budget)}).`,
        createdAt,
      });
    });
}

export function getTargetNotifications(targets, createdAt) {
  return targets
    .filter((target) => {
      const targetAmount = Number(target?.targetAmount) || 0;
      const savedAmount = Number(target?.savedAmount) || 0;

      return targetAmount > 0 && savedAmount >= targetAmount;
    })
    .map((target) =>
      createNotification({
        id: `target-completed-${target.id}`,
        type: "target",
        title: "Target tabungan tercapai!",
        message: `Selamat! Target "${target.title}" berhasil kamu capai.`,
        createdAt,
      }),
    );
}

export function getUnusualExpenseNotifications(transactions, period, today, createdAt) {
  const elapsedDays = getDayDifference(period.startDate, today);

  if (elapsedDays < 3) return [];

  let previousExpense = 0;
  let todayExpense = 0;

  for (const trx of transactions) {
    if (!isValidTransactionDate(trx?.date) || trx.type === "saving") {
      continue;
    }

    const amount = Number(trx.amount) || 0;

    if (amount >= 0) continue;

    const expense = Math.abs(amount);

    if (trx.date >= period.startDate && trx.date < today) {
      previousExpense += expense;
    } else if (trx.date === today) {
      todayExpense += expense;
    }
  }

  const dailyAverage = previousExpense / elapsedDays;

  if (dailyAverage <= 0 || todayExpense <= dailyAverage * 1.5) {
    return [];
  }

  const percentage = Math.round((todayExpense / dailyAverage) * 100);

  return [
    createNotification({
      id: `unusual-expense-${today}`,
      type: "expense",
      title: "Pengeluaran hari ini meningkat",
      message: `Pengeluaranmu hari ini ${percentage}% dari rata-rata harian periode ini (${formatCurrency(dailyAverage)}). Coba periksa kembali pengeluaranmu.`,
      createdAt,
    }),
  ];
}

export function getSavingReminderNotification(transactions, targets, reminderStartDate, today, createdAt) {
  if (targets.length === 0) return null;

  const latestSavingDate = getLatestSavingDate(transactions);
  const referenceDate = latestSavingDate || reminderStartDate;

  if (!referenceDate || getDayDifference(referenceDate, today) < 7) {
    return null;
  }

  return createNotification({
    id: `saving-reminder-${referenceDate}`,
    type: "saving-reminder",
    title: "Waktunya menabung!",
    message: "Sudah 7 hari kamu belum menambahkan tabungan ke target mana pun. Yuk, sisihkan sedikit uang hari ini!",
    createdAt,
  });
}
