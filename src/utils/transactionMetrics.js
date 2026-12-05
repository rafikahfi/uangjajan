import { DASHBOARD_SUMMARY, RECENT_ACTIVITIES } from "../constants/dashboardData";
import { REPORT_SUMMARY } from "../constants/reportData";

const CATEGORY_STYLE_MAP = {
  Makanan: {
    dotClass: "bg-orange-400",
    barClass: "bg-orange-400",
    badgeTone: "orange",
    badgeLetter: "M",
    bucket: "needs",
  },
  Sekolah: {
    dotClass: "bg-sky-500",
    barClass: "bg-sky-500",
    badgeTone: "blue",
    badgeLetter: "S",
    bucket: "needs",
  },
  Hiburan: {
    dotClass: "bg-purple-500",
    barClass: "bg-purple-500",
    badgeTone: "purple",
    badgeLetter: "H",
    bucket: "wants",
  },
  Belanja: {
    dotClass: "bg-pink-500",
    barClass: "bg-pink-500",
    badgeTone: "pink",
    badgeLetter: "B",
    bucket: "wants",
  },
  Pemasukan: {
    dotClass: "bg-emerald-500",
    barClass: "bg-emerald-500",
    badgeTone: "green",
    badgeLetter: "P",
    bucket: "income",
  },
};

function normalizeCategoryName(rawCategory) {
  const cleaned = String(rawCategory || "").trim();
  if (!cleaned) return "Belanja";
  if (cleaned.toLowerCase() === "makanan dan minuman" || cleaned.toLowerCase() === "makanan") {
    return "Makanan dan Minuman";
  }
  return cleaned;
}

function getBucketForCategory(categoryName) {
  const normalized = normalizeCategoryName(categoryName);
  const mapped = CATEGORY_STYLE_MAP[normalized]?.bucket;
  if (mapped) return mapped;

  const lower = normalized.toLowerCase();
  if (
    lower.includes("makan") ||
    lower.includes("minum") ||
    lower.includes("sekolah") ||
    lower.includes("kuliah") ||
    lower.includes("transport") ||
    lower.includes("kost") ||
    lower.includes("tagihan") ||
    lower.includes("listrik")
  ) {
    return "needs";
  }
  return "wants";
}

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
  const normalizedCategory = normalizeCategoryName(trx.category);
  const style = CATEGORY_STYLE_MAP[normalizedCategory] ?? {
    badgeTone: "blue",
    badgeLetter: (trx.title || "T").charAt(0).toUpperCase(),
  };

  return {
    id: trx.id || `trx-${index}`,
    title: trx.title,
    category: normalizedCategory,
    timeLabel: trx.timeLabel || trx.date || "Baru saja",
    date: trx.date || "",
    amount: Number(trx.amount) || 0,
    badgeLetter: (trx.title || style.badgeLetter).charAt(0).toUpperCase(),
    badgeTone: trx.tone || style.badgeTone,
  };
}

export function computeFinancialMetrics(transactions = [], targets = []) {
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
      const catName = normalizeCategoryName(trx?.category || "Belanja");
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
    const normalizedName = normalizeCategoryName(cat.name);
    const style = CATEGORY_STYLE_MAP[normalizedName] ?? {
      dotClass: cat.dotClass || "bg-emerald-500",
      barClass: cat.barClass || "bg-emerald-500",
    };
    const existing = mergedCategoriesMap.get(normalizedName);
    mergedCategoriesMap.set(normalizedName, {
      id: existing?.id || cat.id || `cat-${normalizedName.toLowerCase().replace(/\s+/g, "-")}`,
      name: normalizedName,
      amount: (existing?.amount || 0) + (Number(cat.amount) || 0),
      percentage: 0,
      dotClass: style.dotClass,
      barClass: style.barClass,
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
        id: `cat-${catName.toLowerCase().replace(/\s+/g, "-")}`,
        name: catName,
        amount: extraAmt,
        percentage: 0,
        dotClass: style.dotClass,
        barClass: style.barClass,
      });
    }
  }

  const totalReportExpense = (Number(REPORT_SUMMARY?.totalExpense) || 0) + addedExpense;

  const categories = Array.from(mergedCategoriesMap.values())
    .sort((a, b) => b.amount - a.amount)
    .map((cat) => {
      const pct = totalReportExpense > 0 ? Math.min(100, Math.round((cat.amount / totalReportExpense) * 100)) : 0;
      return {
        ...cat,
        percentage: pct,
      };
    });

  let needsActual = 0;
  let wantsActual = 0;
  for (const cat of categories) {
    if (getBucketForCategory(cat.name) === "needs") {
      needsActual += cat.amount;
    } else {
      wantsActual += cat.amount;
    }
  }

  const needsBudget = Math.round(monthlyIncome * 0.5);
  const wantsBudget = Math.round(monthlyIncome * 0.3);
  const savingsBudget = Math.round(monthlyIncome * 0.2);

  const netCashflow = monthlyIncome - monthlyExpense;
  const actualSavings = Math.max(0, netCashflow);
  const savedInGoals = Array.isArray(targets)
    ? targets.reduce((sum, item) => sum + (Number(item?.savedAmount) || 0), 0)
    : 0;

  const needsRatioOfIncome = monthlyIncome > 0 ? Math.round((needsActual / monthlyIncome) * 100) : 0;
  const wantsRatioOfIncome = monthlyIncome > 0 ? Math.round((wantsActual / monthlyIncome) * 100) : 0;
  const savingsRatioOfIncome = monthlyIncome > 0 ? Math.round((actualSavings / monthlyIncome) * 100) : 0;

  const isWantsOver = wantsActual > wantsBudget;
  const isNeedsOver = needsActual > needsBudget;
  const isSavingsHealthy = actualSavings >= savingsBudget;

  let headline = "Alokasi 50/30/20 cukup seimbang";
  let description = `Dari pemasukan bulanan, batas idealmu adalah Kebutuhan 50%, Keinginan 30%, dan Tabungan 20%. Saat ini tabungan/sisa uangmu sekitar ${savingsRatioOfIncome}% dari pemasukan.`;

  if (isWantsOver && isNeedsOver) {
    headline = "Kebutuhan & keinginan lewat batas ideal";
    description = `Pengeluaran kebutuhan (${needsRatioOfIncome}% pemasukan) dan keinginan (${wantsRatioOfIncome}% pemasukan) sama-sama di atas porsi 50%/30%. Coba tahan belanja non-prioritas agar porsi tabungan 20% tetap terjaga.`;
  } else if (isWantsOver) {
    headline = "Porsi keinginan melewati batas 30%";
    description = `Keinginanmu sudah mencapai ${wantsRatioOfIncome}% dari pemasukan (batas ideal 30%). Kurangi jajan/hiburan ekstra supaya jatah tabungan 20% tidak tergerus.`;
  } else if (isNeedsOver) {
    headline = "Porsi kebutuhan melewati batas 50%";
    description = `Pengeluaran kebutuhan mencapai ${needsRatioOfIncome}% dari pemasukan (batas ideal 50%). Cek pos harian agar selisihnya bisa dialihkan ke tabungan.`;
  } else if (isSavingsHealthy) {
    headline = "Target tabungan 20% sudah tercapai!";
    description = `Mantap! Porsi tabungan/sisa danamu sudah ${savingsRatioOfIncome}% dari pemasukan (target ideal 20%), sementara kebutuhan dan keinginan masih terkendali.`;
  }

  const allocationRule = {
    monthlyIncome,
    needs: {
      label: "Kebutuhan",
      ratio: 50,
      budget: needsBudget,
      actual: needsActual,
      percentOfIncome: needsRatioOfIncome,
      isOver: isNeedsOver,
    },
    wants: {
      label: "Keinginan",
      ratio: 30,
      budget: wantsBudget,
      actual: wantsActual,
      percentOfIncome: wantsRatioOfIncome,
      isOver: isWantsOver,
    },
    savings: {
      label: "Tabungan",
      ratio: 20,
      budget: savingsBudget,
      actual: actualSavings,
      savedInGoals,
      percentOfIncome: savingsRatioOfIncome,
      isHealthy: isSavingsHealthy,
    },
  };

  const computedReport = {
    ...REPORT_SUMMARY,
    totalExpense: totalReportExpense,
    categories,
    allocationRule,
    smartSummary: {
      ...REPORT_SUMMARY.smartSummary,
      badgeLabel: "ATURAN 50 / 30 / 20",
      headline,
      description,
      savingsLabel: "Porsi tabungan (target 20% pemasukan)",
      savingsAmount: actualSavings,
      savingsTargetAmount: savingsBudget,
    },
  };

  return {
    summary,
    recentActivities,
    computedReport,
  };
}
