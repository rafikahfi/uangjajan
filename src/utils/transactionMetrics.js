const CATEGORY_STYLE_MAP = {
  Makanan: {
    dotClass: "bg-orange-400",
    barClass: "bg-orange-400",
    badgeTone: "orange",
    badgeLetter: "M",
    bucket: "needs",
  },

  Kesehatan: {
    dotClass: "bg-red-500",
    barClass: "bg-red-500",
    badgeTone: "red",
    badgeLetter: "K",
    bucket: "needs",
  },
  Sekolah: {
    dotClass: "bg-sky-500",
    barClass: "bg-sky-500",
    badgeTone: "blue",
    badgeLetter: "S",
    bucket: "needs",
  },
  Cicilan: {
    dotClass: "bg-amber-500",
    barClass: "bg-amber-500",
    badgeTone: "amber",
    badgeLetter: "C",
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
    return "Makanan";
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

    return new Date(year, month - 1, day, hours, minutes).getTime();
  }

  return -fallbackIndex;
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

function normalizePeriodStartDay(value) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) return 27;

  return Math.min(31, Math.max(1, Math.floor(parsed)));
}

function getPeriodStartForMonth(year, monthIndex, startDay) {
  const lastDayOfMonth = new Date(year, monthIndex + 1, 0).getDate();
  const actualDay = Math.min(startDay, lastDayOfMonth);

  return new Date(year, monthIndex, actualDay);
}

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatFinancialPeriodLabel(startDate, endDate) {
  const formatter = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const startLabel = formatter.format(startDate);
  const endLabel = formatter.format(endDate);

  return `${startLabel} – ${endLabel}`;
}

export function getFinancialPeriod(startDay = 27, referenceDate = new Date()) {
  const normalizedStartDay = normalizePeriodStartDay(startDay);

  const today = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());

  let startDate = getPeriodStartForMonth(today.getFullYear(), today.getMonth(), normalizedStartDay);

  // Jika tanggal hari ini belum mencapai tanggal mulai periode,
  // gunakan periode yang dimulai pada bulan sebelumnya.
  if (today < startDate) {
    startDate = getPeriodStartForMonth(today.getFullYear(), today.getMonth() - 1, normalizedStartDay);
  }

  const nextStartDate = getPeriodStartForMonth(startDate.getFullYear(), startDate.getMonth() + 1, normalizedStartDay);

  const endDate = new Date(nextStartDate.getFullYear(), nextStartDate.getMonth(), nextStartDate.getDate() - 1);

  return {
    startDay: normalizedStartDay,
    startDate: toISODate(startDate),
    endDate: toISODate(endDate),
    label: formatFinancialPeriodLabel(startDate, endDate),
  };
}

function isWithinFinancialPeriod(dateString, period) {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  return dateString >= period.startDate && dateString <= period.endDate;
}

export function computeFinancialMetrics(transactions = [], targets = [], periodStartDay = 27, openingBalance = 0) {
  const validTransactions = Array.isArray(transactions) ? transactions : [];
  const financialPeriod = getFinancialPeriod(periodStartDay);

  let totalIncome = 0;
  let totalExpense = 0;
  let monthlyIncome = 0;
  let monthlyExpense = 0;
  let monthlySavings = 0;

  const monthlyCategories = {};

  for (const trx of validTransactions) {
    const amount = Math.abs(Number(trx?.amount) || 0);
    const type = trx?.type;
    const isInCurrentPeriod = isWithinFinancialPeriod(trx?.date, financialPeriod);

    if (type === "income") {
      totalIncome += amount;

      if (isInCurrentPeriod) {
        monthlyIncome += amount;
      }
    } else if (type === "expense") {
      totalExpense += amount;

      if (isInCurrentPeriod) {
        monthlyExpense += amount;

        const categoryName = normalizeCategoryName(trx.category);
        monthlyCategories[categoryName] = (monthlyCategories[categoryName] || 0) + amount;
      }
    } else if (type === "saving") {
      if (isInCurrentPeriod) {
        monthlySavings -= Number(trx.amount) || 0;
      }
    }
  }

  const totalSavings = validTransactions
    .filter((trx) => trx?.type === "saving")
    .reduce((total, trx) => total + (Number(trx.amount) || 0), 0);

  const initialBalance = Number(openingBalance) || 0;

  const totalBalance = initialBalance + totalIncome - totalExpense + totalSavings;

  let expenseStatusNote;

  if (monthlyIncome <= 0 && monthlyExpense > 0) {
    expenseStatusNote =
      "Belum ada pemasukan yang tercatat. Coba evaluasi pengeluaranmu dan catat pemasukan agar kondisi keuangan bisa dipantau.";
  } else if (monthlyIncome <= 0) {
    expenseStatusNote =
      "Belum ada data pemasukan untuk periode ini. Catat transaksimu untuk melihat kondisi pengeluaran.";
  } else if (monthlyExpense === 0) {
    expenseStatusNote = "Belum ada pengeluaran pada periode ini. Pertahankan pengelolaan uangmu!";
  } else {
    const expensePercentage = (monthlyExpense / monthlyIncome) * 100;

    if (expensePercentage < 50) {
      expenseStatusNote = "Hebat, pengeluaranmu masih terkendali. Pertahankan sampai akhir periode!";
    } else if (expensePercentage < 80) {
      expenseStatusNote = "Pengeluaranmu mulai meningkat. Perhatikan kembali pengeluaran berikutnya.";
    } else if (expensePercentage <= 100) {
      expenseStatusNote = "Hati-hati, pengeluaranmu hampir menyamai pemasukan. Prioritaskan kebutuhan penting.";
    } else {
      expenseStatusNote = "Pengeluaranmu sudah melebihi pemasukan periode ini. Yuk, evaluasi kembali pengeluaranmu.";
    }
  }

  const summary = {
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    monthlySavings,
    expenseStatusNote,
    periodLabel: financialPeriod.label,
    periodStartDate: financialPeriod.startDate,
    periodEndDate: financialPeriod.endDate,
  };

  const sortedTransactions = validTransactions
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

  const recentActivities = sortedTransactions.slice(0, 4).map(mapTransactionToActivity);

  const totalReportExpense = monthlyExpense;

  const categories = Object.entries(monthlyCategories)
    .map(([name, amount]) => {
      const style = CATEGORY_STYLE_MAP[name] ?? {};

      return {
        id: `cat-${name.toLowerCase().replace(/\s+/g, "-")}`,
        name,
        amount,
        percentage: totalReportExpense > 0 ? Math.round((amount / totalReportExpense) * 100) : 0,
        dotClass: style.dotClass || "bg-emerald-500",
        barClass: style.barClass || "bg-emerald-500",
      };
    })
    .sort((a, b) => b.amount - a.amount);

  let needsActual = 0;
  let wantsActual = 0;

  for (const category of categories) {
    if (getBucketForCategory(category.name) === "needs") {
      needsActual += category.amount;
    } else {
      wantsActual += category.amount;
    }
  }

  const needsBudget = Math.round(monthlyIncome * 0.5);
  const wantsBudget = Math.round(monthlyIncome * 0.3);
  const savingsBudget = Math.round(monthlyIncome * 0.2);

  const actualSavings = Math.max(0, monthlySavings);

  const savedInGoals = Array.isArray(targets)
    ? targets.reduce((sum, item) => sum + (Number(item?.savedAmount) || 0), 0)
    : 0;

  const needsRatioOfIncome = monthlyIncome > 0 ? Math.round((needsActual / monthlyIncome) * 100) : 0;

  const wantsRatioOfIncome = monthlyIncome > 0 ? Math.round((wantsActual / monthlyIncome) * 100) : 0;

  const savingsRatioOfIncome = monthlyIncome > 0 ? Math.round((actualSavings / monthlyIncome) * 100) : 0;

  const isWantsOver = wantsActual > wantsBudget;
  const isNeedsOver = needsActual > needsBudget;
  const isSavingsHealthy = actualSavings >= savingsBudget;

  let headline = "Belum ada data untuk dianalisis";

  let description = "Catat pemasukan dan pengeluaranmu untuk melihat analisis keuangan berdasarkan aturan 50/30/20.";

  if (monthlyIncome > 0) {
    headline = "Alokasi 50/30/20 cukup seimbang";

    description = `Dari pemasukan periode ini, batas idealmu adalah Kebutuhan 50%, Keinginan 30%, dan Tabungan 20%. Saat ini tabungan/sisa uangmu sekitar ${savingsRatioOfIncome}% dari pemasukan.`;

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
    totalExpense: totalReportExpense,
    categories,
    allocationRule,
    periodLabel: financialPeriod.label,
    smartSummary: {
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
