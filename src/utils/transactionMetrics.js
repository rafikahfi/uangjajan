import { DASHBOARD_SUMMARY, RECENT_ACTIVITIES } from "../constants/dashboardData";
import { REPORT_SUMMARY } from "../constants/reportData";

const CATEGORY_STYLE_MAP = {
  Makanan: {
    dotClass: "bg-orange-400",
    barClass: "bg-orange-400",
    badgeTone: "orange",
    badgeLetter: "M",
  },
  Sekolah: {
    dotClass: "bg-sky-500",
    barClass: "bg-sky-500",
    badgeTone: "blue",
    badgeLetter: "S",
  },
  Hiburan: {
    dotClass: "bg-purple-500",
    barClass: "bg-purple-500",
    badgeTone: "purple",
    badgeLetter: "H",
  },
  Belanja: {
    dotClass: "bg-pink-500",
    barClass: "bg-pink-500",
    badgeTone: "pink",
    badgeLetter: "B",
  },
  Pemasukan: {
    dotClass: "bg-emerald-500",
    barClass: "bg-emerald-500",
    badgeTone: "green",
    badgeLetter: "P",
  },
};

function parseActivityTimestamp(trx, fallbackIndex) {
  if (trx?.date && /^\d{4}-\d{2}-\d{2}$/.test(trx.date)) {
    const [year, month, day] = trx.date.split("-").map(Number);
    const timeMatch = String(trx?.timeLabel || "").match(/(\d{1,2}):(\d{2})/);
    const hours = timeMatch ? Number(timeMatch[1]) : 0;
    const minutes = timeMatch ? Number(timeMatch[2]) : 0;
    return new Date(year, (month || 1) - 1, day || 1, hours, minutes).getTime();
  }

  const label = String(trx?.timeLabel || "").toLowerCase();
  const now = new Date();
  const timeMatch = label.match(/(\d{1,2}):(\d{2})/);
  const hours = timeMatch ? Number(timeMatch[1]) : 0;
  const minutes = timeMatch ? Number(timeMatch[2]) : 0;

  if (label.includes("kemarin")) {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, hours, minutes).getTime();
  }

  const daysAgoMatch = label.match(/(\d+)\s*hari\s*lalu/);
  if (daysAgoMatch) {
    const daysAgo = Number(daysAgoMatch[1]);
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hours, minutes).getTime();
  }

  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes).getTime() - fallbackIndex;
}

function mapTransactionToActivity(trx, index) {
  const style = CATEGORY_STYLE_MAP[trx.category] ?? {
    badgeTone: "blue",
    badgeLetter: (trx.title || "T").charAt(0).toUpperCase(),
  };

  return {
    id: trx.id || `trx-${index}`,
    title: trx.title,
    category: trx.category,
    timeLabel: trx.timeLabel || trx.date || "Baru saja",
    date: trx.date || "",
    amount: Number(trx.amount) || 0,
    badgeLetter: (trx.title || style.badgeLetter).charAt(0).toUpperCase(),
    badgeTone: trx.tone || style.badgeTone,
  };
}

export function computeFinancialMetrics(transactions = []) {
  let addedIncome = 0;
  let addedExpense = 0;
  const extraByCategory = {};

  for (const trx of transactions) {
    const val = Number(trx?.amount) || 0;
    if (val > 0) {
      addedIncome += val;
    } else if (val < 0) {
      const absVal = Math.abs(val);
      addedExpense += absVal;
      const catName = trx?.category || "Belanja";
      extraByCategory[catName] = (extraByCategory[catName] || 0) + absVal;
    }
  }

  const baseIncome = Number(DASHBOARD_SUMMARY.monthlyIncome) || 0;
  const baseExpense = Number(DASHBOARD_SUMMARY.monthlyExpense) || 0;
  const baseBalance = Number(DASHBOARD_SUMMARY.totalBalance) || 0;

  const monthlyIncome = baseIncome + addedIncome;
  const monthlyExpense = baseExpense + addedExpense;
  const totalBalance = baseBalance + addedIncome - addedExpense;

  const summary = {
    ...DASHBOARD_SUMMARY,
    totalBalance,
    monthlyIncome,
    monthlyExpense,
  };

  const sortedTransactions = transactions
    .map((trx, index) => ({
      trx,
      index,
      timestamp: parseActivityTimestamp(trx, index),
    }))
    .sort((a, b) => {
      if (b.timestamp !== a.timestamp) {
        return b.timestamp - a.timestamp;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.trx);

  const mappedActivities = sortedTransactions.map(mapTransactionToActivity);
  const recentActivities = mappedActivities.length > 0 ? mappedActivities.slice(0, 4) : RECENT_ACTIVITIES.slice(0, 4);

  const baseCategories = REPORT_SUMMARY?.categories ?? [];
  const mergedCategoriesMap = new Map();

  for (const cat of baseCategories) {
    mergedCategoriesMap.set(cat.name, {
      ...cat,
      amount: Number(cat.amount) || 0,
    });
  }

  for (const [catName, extraAmt] of Object.entries(extraByCategory)) {
    const existing = mergedCategoriesMap.get(catName);
    if (existing) {
      mergedCategoriesMap.set(catName, {
        ...existing,
        amount: existing.amount + extraAmt,
      });
    } else {
      const style = CATEGORY_STYLE_MAP[catName] ?? {
        dotClass: "bg-emerald-500",
        barClass: "bg-emerald-500",
      };
      mergedCategoriesMap.set(catName, {
        id: `cat-${catName.toLowerCase()}`,
        name: catName,
        amount: extraAmt,
        percentage: 0,
        dotClass: style.dotClass,
        barClass: style.barClass,
      });
    }
  }

  const totalReportExpense = (Number(REPORT_SUMMARY?.totalExpense) || 0) + addedExpense;

  const categories = Array.from(mergedCategoriesMap.values()).map((cat) => {
    const pct = totalReportExpense > 0 ? Math.min(100, Math.round((cat.amount / totalReportExpense) * 100)) : 0;
    return {
      ...cat,
      percentage: pct,
    };
  });

  const computedReport = {
    ...REPORT_SUMMARY,
    totalExpense: totalReportExpense,
    categories,
    smartSummary: {
      ...REPORT_SUMMARY.smartSummary,
      savingsAmount: Math.max(0, monthlyIncome - monthlyExpense),
    },
  };

  return {
    summary,
    recentActivities,
    computedReport,
  };
}
