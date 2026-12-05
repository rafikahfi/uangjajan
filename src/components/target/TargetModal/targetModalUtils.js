export const TONE_OPTIONS = [
  { value: "forest", label: "Hijau Hutan" },
  { value: "orange", label: "Oranye" },
  { value: "emerald", label: "Zamrud" },
];

export function getTodayDateInput() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
