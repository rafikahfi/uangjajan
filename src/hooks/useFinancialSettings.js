import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const DEFAULT_FINANCIAL_SETTINGS = {
  periodStartDay: 27,
  openingBalance: 0,
  reminderStartDate: null,
};

function mapFinancialSettings(row) {
  return {
    periodStartDay: Number(row.period_start_day) || 27,
    openingBalance: Number(row.opening_balance) || 0,
    reminderStartDate: row.reminder_start_date || null,
  };
}

export default function useFinancialSettings(user) {
  const userId = user?.id;

  const [financialSettings, setFinancialSettings] = useState(DEFAULT_FINANCIAL_SETTINGS);
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [settingsError, setSettingsError] = useState(null);

  const requestIdRef = useRef(0);

  const refreshFinancialSettings = useCallback(async () => {
    if (!userId) {
      setFinancialSettings(DEFAULT_FINANCIAL_SETTINGS);
      setIsLoading(false);
      setSettingsError(null);

      return { error: null };
    }

    const requestId = ++requestIdRef.current;

    setIsLoading(true);
    setSettingsError(null);

    try {
      let { data, error } = await supabase
        .from("financial_settings")
        .select("period_start_day, opening_balance, reminder_start_date")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;

      // Buat pengaturan default jika user belum memiliki data.
      if (!data) {
        const { data: insertedData, error: insertError } = await supabase
          .from("financial_settings")
          .insert({
            user_id: userId,
            period_start_day: 27,
          })
          .select("period_start_day, opening_balance, reminder_start_date")
          .single();

        // Jika terjadi konflik karena data dibuat bersamaan,
        // ambil kembali data yang sudah tersedia.
        if (insertError?.code === "23505") {
          const { data: existingData, error: selectError } = await supabase
            .from("financial_settings")
            .select("period_start_day, opening_balance, reminder_start_date")
            .eq("user_id", userId)
            .single();

          if (selectError) throw selectError;

          data = existingData;
        } else {
          if (insertError) throw insertError;

          data = insertedData;
        }
      }

      if (requestId === requestIdRef.current) {
        setFinancialSettings(mapFinancialSettings(data));
      }

      return { error: null };
    } catch (error) {
      console.error("Gagal mengambil pengaturan keuangan:", error);

      if (requestId === requestIdRef.current) {
        setSettingsError(error.message || "Gagal mengambil pengaturan.");
      }

      return { error };
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [userId]);

  const updateFinancialSettings = useCallback(
    async (updatedSettings) => {
      if (!userId) {
        return { error: new Error("User belum terautentikasi.") };
      }

      const periodStartDay = Number(updatedSettings?.periodStartDay);

      if (!Number.isInteger(periodStartDay) || periodStartDay < 1 || periodStartDay > 28) {
        return {
          error: new Error("Tanggal periode harus antara 1 sampai 28."),
        };
      }

      try {
        const { data, error } = await supabase
          .from("financial_settings")
          .update({
            period_start_day: periodStartDay,
          })
          .eq("user_id", userId)
          .select("period_start_day, opening_balance, reminder_start_date")
          .single();

        if (error) throw error;

        setFinancialSettings(mapFinancialSettings(data));
        setSettingsError(null);

        return { error: null };
      } catch (error) {
        console.error("Gagal memperbarui pengaturan keuangan:", error);

        setSettingsError(error.message || "Gagal memperbarui pengaturan.");

        return { error };
      }
    },
    [userId],
  );

  const updateReminderStartDate = useCallback(
    async (date) => {
      if (!userId) {
        return { error: new Error("User belum terautentikasi.") };
      }

      try {
        const { data, error } = await supabase
          .from("financial_settings")
          .update({
            reminder_start_date: date || null,
          })
          .eq("user_id", userId)
          .select("period_start_day, opening_balance, reminder_start_date")
          .single();

        if (error) throw error;

        setFinancialSettings(mapFinancialSettings(data));
        setSettingsError(null);

        return { error: null };
      } catch (error) {
        console.error("Gagal memperbarui tanggal pengingat:", error);

        setSettingsError(error.message || "Gagal memperbarui tanggal pengingat.");

        return { error };
      }
    },
    [userId],
  );

  useEffect(() => {
    let isActive = true;

    Promise.resolve().then(() => {
      if (isActive) {
        refreshFinancialSettings();
      }
    });

    return () => {
      isActive = false;
    };
  }, [refreshFinancialSettings]);

  return {
    financialSettings,
    isLoading,
    settingsError,
    updateFinancialSettings,
    updateReminderStartDate,
    refreshFinancialSettings,
  };
}
