import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { getFinancialPeriod } from "../utils/transactionMetrics";

import {
  getTodayIsoDate,
  getLatestSavingDate,
  mapNotificationFromSupabase,
} from "../utils/notifications/notificationUtils";

import {
  getBudgetNotifications,
  getTargetNotifications,
  getUnusualExpenseNotifications,
  getSavingReminderNotification,
} from "../utils/notifications/notificationGenerators";

export default function useNotifications(
  transactions = [],
  targets = [],
  periodStartDay = 27,
  userId,
  reminderStartDate,
  updateReminderStartDate,
  isDataReady = true,
) {
  const [notifications, setNotifications] = useState([]);
  const requestIdRef = useRef(0);

  const refreshNotifications = useCallback(async () => {
    if (!userId) {
      setNotifications([]);
      return { error: null };
    }

    try {
      const { data, error } = await supabase
        .from("notifications")
        .select("id, dedupe_key, type, title, message, is_read, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setNotifications((data || []).map(mapNotificationFromSupabase));

      return { error: null };
    } catch (error) {
      console.error("Gagal mengambil notifikasi:", error);
      return { error };
    }
  }, [userId]);

  useEffect(() => {
    if (!userId || !isDataReady) {
      return;
    }

    let isActive = true;
    const requestId = ++requestIdRef.current;

    async function processNotifications() {
      try {
        const today = getTodayIsoDate();
        const createdAt = new Date().toISOString();

        const safeTransactions = Array.isArray(transactions) ? transactions : [];
        const safeTargets = Array.isArray(targets) ? targets : [];

        let currentReminderStartDate = reminderStartDate || "";

        // Mulai menghitung pengingat jika belum pernah menabung.
        if (!getLatestSavingDate(safeTransactions) && safeTargets.length > 0 && !currentReminderStartDate) {
          const result = await updateReminderStartDate(today);

          if (result?.error) throw result.error;

          currentReminderStartDate = today;
        }

        const financialPeriod = getFinancialPeriod(periodStartDay);

        const candidates = [
          ...getBudgetNotifications(safeTransactions, financialPeriod, createdAt),
          ...getTargetNotifications(safeTargets, createdAt),
          ...getUnusualExpenseNotifications(safeTransactions, financialPeriod, today, createdAt),
        ];

        const savingReminder = getSavingReminderNotification(
          safeTransactions,
          safeTargets,
          currentReminderStartDate,
          today,
          createdAt,
        );

        if (savingReminder) {
          candidates.push(savingReminder);
        }

        if (!isActive || requestId !== requestIdRef.current) return;

        // Simpan notifikasi baru tanpa membuat duplikat.
        if (candidates.length > 0) {
          const rows = candidates.map((item) => ({
            user_id: userId,
            dedupe_key: item.id,
            type: item.type,
            title: item.title,
            message: item.message,
          }));

          const { error } = await supabase.from("notifications").upsert(rows, {
            onConflict: "user_id,dedupe_key",
            ignoreDuplicates: true,
          });

          if (error) throw error;
        }

        if (!isActive || requestId !== requestIdRef.current) return;

        await refreshNotifications();
      } catch (error) {
        console.error("Gagal memproses notifikasi:", error);
      }
    }

    Promise.resolve().then(() => {
      if (isActive) {
        processNotifications();
      }
    });

    return () => {
      isActive = false;
    };
  }, [
    transactions,
    targets,
    periodStartDay,
    userId,
    reminderStartDate,
    updateReminderStartDate,
    isDataReady,
    refreshNotifications,
  ]);

  const markNotificationAsRead = useCallback(
    async (notificationId) => {
      if (!userId || !notificationId) return { error: null };

      try {
        const { error } = await supabase
          .from("notifications")
          .update({ is_read: true })
          .eq("id", notificationId)
          .eq("user_id", userId);

        if (error) throw error;

        setNotifications((previous) =>
          previous.map((item) => (item.id === notificationId ? { ...item, isRead: true } : item)),
        );

        return { error: null };
      } catch (error) {
        console.error("Gagal menandai notifikasi:", error);
        return { error };
      }
    },
    [userId],
  );

  const markAllNotificationsAsRead = useCallback(async () => {
    if (!userId) return { error: null };

    try {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false);

      if (error) throw error;

      setNotifications((previous) => previous.map((item) => ({ ...item, isRead: true })));

      return { error: null };
    } catch (error) {
      console.error("Gagal menandai semua notifikasi:", error);
      return { error };
    }
  }, [userId]);

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return {
    notifications,
    unreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    refreshNotifications,
  };
}
