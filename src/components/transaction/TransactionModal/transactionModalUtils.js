export function getTodayDateInput() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatTransactionTimeLabel(dateStr, isToday) {
  if (!dateStr) return "Hari ini";

  const [y, m, d] = dateStr.split("-").map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);

  const formattedDate = dateObj.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (isToday) {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");

    return `${formattedDate}, ${hours}:${minutes}`;
  }

  return formattedDate;
}
