import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";

import { DEFAULT_FINANCIAL_SETTINGS, mapFinancialSettings } from "../utils/financialSettings/financialSettingsUtils";

export default function useFinancialSettings(user) {
  const userId = user?.id;

  const [financialSettings, setFinancialSettings] = useState(DEFAULT_FINANCIAL_SETTINGS);
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [settingsError, setSettingsError] = useState(null);

  const requestIdRef = useRef(0);
  const userIdRef = useRef(userId);

  // Mengambil pengaturan keuangan dari Supabase
  const refreshFinancialSettings = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!userId) {
      setFinancialSettings(DEFAULT_FINANCIAL_SETTINGS);
      setIsLoading(false);
      setSettingsError(null);

      return { error: null };
    }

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

      // Abaikan respons jika request sudah tidak relevan.
      if (requestId === requestIdRef.current && userIdRef.current === userId) {
        setFinancialSettings(mapFinancialSettings(data));
      }

      return { error: null };
    } catch (error) {
      console.error("Gagal mengambil pengaturan keuangan:", error);

      if (requestId === requestIdRef.current && userIdRef.current === userId) {
        setSettingsError(error.message || "Gagal mengambil pengaturan.");
      }

      return { error };
    } finally {
      if (requestId === requestIdRef.current && userIdRef.current === userId) {
        setIsLoading(false);
      }
    }
  }, [userId]);

  // Memperbarui tanggal awal periode keuangan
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

        if (userIdRef.current === userId) {
          setFinancialSettings(mapFinancialSettings(data));
          setSettingsError(null);
        }

        return { error: null };
      } catch (error) {
        console.error("Gagal memperbarui pengaturan keuangan:", error);

        if (userIdRef.current === userId) {
          setSettingsError(error.message || "Gagal memperbarui pengaturan.");
        }

        return { error };
      }
    },
    [userId],
  );

  // Memperbarui tanggal mulai pengingat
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

        if (userIdRef.current === userId) {
          setFinancialSettings(mapFinancialSettings(data));
          setSettingsError(null);
        }

        return { error: null };
      } catch (error) {
        console.error("Gagal memperbarui tanggal pengingat:", error);

        if (userIdRef.current === userId) {
          setSettingsError(error.message || "Gagal memperbarui tanggal pengingat.");
        }

        return { error };
      }
    },
    [userId],
  );

  useEffect(() => {
    // Perbarui identitas user setelah render.
    userIdRef.current = userId;

    // Jalankan pengambilan data setelah effect selesai.
    Promise.resolve().then(() => {
      refreshFinancialSettings();
    });

    return () => {
      // Membatalkan validitas request ketika user berubah atau hook dilepas.
      requestIdRef.current += 1;
    };
  }, [userId, refreshFinancialSettings]);

  return {
    financialSettings,
    isLoading,
    settingsError,
    updateFinancialSettings,
    updateReminderStartDate,
    refreshFinancialSettings,
  };
}
