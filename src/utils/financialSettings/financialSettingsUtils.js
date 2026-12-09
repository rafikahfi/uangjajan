export const DEFAULT_FINANCIAL_SETTINGS = {
  periodStartDay: 27,
  openingBalance: 0,
  reminderStartDate: null,
};

// Mengubah format data Supabase menjadi format yang digunakan frontend
export function mapFinancialSettings(row) {
  return {
    periodStartDay: Number(row.period_start_day) || 27,
    openingBalance: Number(row.opening_balance) || 0,
    reminderStartDate: row.reminder_start_date || null,
  };
}
