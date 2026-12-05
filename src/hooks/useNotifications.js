import { useEffect } from "react";
import useLocalStorage from "./useLocalStorage";
import { getFinancialPeriod } from "../utils/transactionMetrics";

const NOTIFICATION_STORAGE_KEY = "uangjajan_notifications_v1";

const INITIAL_NOTIFICATION_STATE = {
  items: [],
  reminderStartDate: "",
};

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseIsoDate(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString || "")) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getDayDifference(startDate, endDate) {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);

  if (!start || !end) return 0;

  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());

  return Math.floor((endUtc - startUtc) / 86400000);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function isValidTransactionDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date || "");
}

function getLatestSavingDate(transactions) {
  return (
    transactions
      .filter((item) => item?.type === "saving" && isValidTransactionDate(item.date))
      .map((item) => item.date)
      .sort((a, b) => b.localeCompare(a))[0] || ""
  );
}

function getCategoryBucket(category) {
  const normalized = String(category || "")
    .trim()
    .toLowerCase();

  if (
    normalized.includes("makan") ||
    normalized.includes("minum") ||
    normalized.includes("sekolah") ||
    normalized.includes("kuliah") ||
    normalized.includes("transport") ||
    normalized.includes("kost") ||
    normalized.includes("tagihan") ||
    normalized.includes("listrik")
  ) {
    return "needs";
  }

  return "wants";
}

function createNotification({ id, type, title, message, createdAt }) {
  return {
    id,
    type,
    title,
    message,
    createdAt,
    isRead: false,
  };
}

function getBudgetNotifications(transactions, period, createdAt) {
  let periodIncome = 0;
  let needsExpense = 0;
  let wantsExpense = 0;

  for (const trx of transactions) {
    if (!isValidTransactionDate(trx?.date)) continue;

    if (trx.date < period.startDate || trx.date > period.endDate) {
      continue;
    }

    const amount = Number(trx.amount) || 0;

    if (amount > 0) {
      periodIncome += amount;
      continue;
    }

    // Tabungan tidak dihitung sebagai pengeluaran kebutuhan/keinginan.
    if (amount >= 0 || trx.type === "saving") continue;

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

function getTargetNotifications(targets, createdAt) {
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

function getUnusualExpenseNotifications(transactions, period, today, createdAt) {
  const elapsedDays = getDayDifference(period.startDate, today);

  // Butuh minimal tiga hari sebelumnya sebagai pembanding.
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

function getSavingReminderNotification(transactions, targets, reminderStartDate, today, createdAt) {
  // Tidak perlu mengingatkan jika pengguna belum memiliki target.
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

function normalizeNotificationState(value) {
  if (Array.isArray(value)) {
    return {
      items: value,
      reminderStartDate: "",
    };
  }

  if (!value || typeof value !== "object") {
    return INITIAL_NOTIFICATION_STATE;
  }

  return {
    items: Array.isArray(value.items) ? value.items : [],
    reminderStartDate: typeof value.reminderStartDate === "string" ? value.reminderStartDate : "",
  };
}

export default function useNotifications(transactions = [], targets = [], periodStartDay = 27) {
  const [storedState, setStoredState] = useLocalStorage(NOTIFICATION_STORAGE_KEY, INITIAL_NOTIFICATION_STATE);

  const notificationState = normalizeNotificationState(storedState);
  const notifications = notificationState.items;

  useEffect(() => {
    const today = getTodayIsoDate();
    const createdAt = new Date().toISOString();

    const safeTransactions = Array.isArray(transactions) ? transactions : [];
    const safeTargets = Array.isArray(targets) ? targets : [];

    let reminderStartDate = notificationState.reminderStartDate;

    // Jika belum pernah menabung dan sudah memiliki target,
    // mulai hitung tujuh hari sejak sistem pertama kali mendeteksinya.
    if (!getLatestSavingDate(safeTransactions) && safeTargets.length > 0 && !reminderStartDate) {
      reminderStartDate = today;
    }

    const financialPeriod = getFinancialPeriod(periodStartDay);
    const candidates = [
      ...getBudgetNotifications(safeTransactions, financialPeriod, createdAt),
      ...getTargetNotifications(safeTargets, createdAt),
      ...getUnusualExpenseNotifications(safeTransactions, financialPeriod, today, createdAt),
    ];

    const savingReminder = getSavingReminderNotification(
      safeTransactions,
      safeTargets,
      reminderStartDate,
      today,
      createdAt,
    );

    if (savingReminder) {
      candidates.push(savingReminder);
    }

    setStoredState((previousValue) => {
      const previous = normalizeNotificationState(previousValue);
      const existingIds = new Set(previous.items.map((item) => item.id));

      const newNotifications = candidates.filter((item) => !existingIds.has(item.id));

      const nextReminderStartDate = reminderStartDate || previous.reminderStartDate;

      if (newNotifications.length === 0 && nextReminderStartDate === previous.reminderStartDate) {
        return previousValue;
      }

      return {
        items: [...previous.items, ...newNotifications],
        reminderStartDate: nextReminderStartDate,
      };
    });
  }, [transactions, targets, periodStartDay, notificationState.reminderStartDate, setStoredState]);

  function markNotificationAsRead(notificationId) {
    if (!notificationId) return;

    setStoredState((previousValue) => {
      const previous = normalizeNotificationState(previousValue);

      return {
        ...previous,
        items: previous.items.map((item) => (item.id === notificationId ? { ...item, isRead: true } : item)),
      };
    });
  }

  function markAllNotificationsAsRead() {
    setStoredState((previousValue) => {
      const previous = normalizeNotificationState(previousValue);

      return {
        ...previous,
        items: previous.items.map((item) => ({
          ...item,
          isRead: true,
        })),
      };
    });
  }

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return {
    notifications,
    unreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  };
}
