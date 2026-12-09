export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function parseIsoDate(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString || "")) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function getDayDifference(startDate, endDate) {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);

  if (!start || !end) return 0;

  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());

  return Math.floor((endUtc - startUtc) / 86400000);
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function isValidTransactionDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date || "");
}

export function getLatestSavingDate(transactions) {
  return (
    transactions
      .filter((item) => item?.type === "saving" && Number(item.amount) < 0 && isValidTransactionDate(item.date))
      .map((item) => item.date)
      .sort((a, b) => b.localeCompare(a))[0] || ""
  );
}

export function getCategoryBucket(category) {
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

export function createNotification({ id, type, title, message, createdAt }) {
  return {
    id,
    type,
    title,
    message,
    createdAt,
    isRead: false,
  };
}

export function mapNotificationFromSupabase(notification) {
  return {
    id: notification.id,
    dedupeKey: notification.dedupe_key,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    createdAt: notification.created_at,
    isRead: notification.is_read,
  };
}
