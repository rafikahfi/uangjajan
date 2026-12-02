export function formatRupiah(amount) {
  const absFormatted = new Intl.NumberFormat("id-ID").format(Math.abs(amount));
  return `Rp${absFormatted}`;
}

export function formatThousandsInput(rawValue) {
  const digitsOnly = String(rawValue ?? "").replace(/\D/g, "");
  if (!digitsOnly) return "";
  return Number(digitsOnly).toLocaleString("id-ID");
}

export function parseFormattedAmount(formattedValue) {
  const digitsOnly = String(formattedValue ?? "").replace(/\D/g, "");
  if (!digitsOnly) return 0;
  return Number(digitsOnly);
}
