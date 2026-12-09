import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { mapTransactionFromSupabase, mapTransactionToSupabase } from "../utils/supabaseMappers";

export default function useTransactions(userId) {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);
  const userIdRef = useRef(userId);

  // Mengambil transaksi dari Supabase
  const refreshTransactions = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!userId) {
      setTransactions([]);
      setIsLoading(false);
      setError("");

      return { error: null };
    }

    setIsLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Abaikan respons jika request sudah tidak relevan.
      if (requestId !== requestIdRef.current || userIdRef.current !== userId) {
        return { error: null };
      }

      setTransactions(data.map(mapTransactionFromSupabase));

      return { error: null };
    } catch (error) {
      console.error("Gagal mengambil transaksi:", error);

      if (requestId === requestIdRef.current && userIdRef.current === userId) {
        setError(error.message);
        setTransactions([]);
      }

      return { error };
    } finally {
      if (requestId === requestIdRef.current && userIdRef.current === userId) {
        setIsLoading(false);
      }
    }
  }, [userId]);

  // Mengambil transaksi saat pertama kali dimuat dan ketika user berubah
  useEffect(() => {
    userIdRef.current = userId;

    Promise.resolve().then(() => {
      refreshTransactions();
    });

    return () => {
      // Membatalkan validitas request ketika user berubah atau hook dilepas.
      requestIdRef.current += 1;
    };
  }, [userId, refreshTransactions]);

  // Menambahkan transaksi
  async function addTransaction(newTransaction) {
    if (!userId || !newTransaction) {
      return { error: new Error("User atau data transaksi tidak ditemukan.") };
    }

    if (!["income", "expense", "saving"].includes(newTransaction.type)) {
      return { error: new Error("Jenis transaksi tidak valid.") };
    }

    setError("");

    const { data, error } = await supabase
      .from("transactions")
      .insert(mapTransactionToSupabase(newTransaction, userId))
      .select()
      .single();

    if (error) {
      if (userIdRef.current === userId) {
        setError(error.message);
      }

      return { error };
    }

    const mappedTransaction = mapTransactionFromSupabase(data);

    if (userIdRef.current === userId) {
      setTransactions((prev) => [mappedTransaction, ...prev]);
    }

    return { data: mappedTransaction, error: null };
  }

  // Mengedit transaksi
  async function updateTransaction(updatedTransaction) {
    if (!userId || !updatedTransaction?.id) {
      return { error: new Error("Data transaksi tidak valid.") };
    }

    if (!["income", "expense", "saving"].includes(updatedTransaction.type)) {
      return { error: new Error("Jenis transaksi tidak valid.") };
    }

    setError("");

    const { data, error } = await supabase
      .from("transactions")
      .update(mapTransactionToSupabase(updatedTransaction, userId))
      .eq("id", updatedTransaction.id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      if (userIdRef.current === userId) {
        setError(error.message);
      }

      return { error };
    }

    const mappedTransaction = mapTransactionFromSupabase(data);

    if (userIdRef.current === userId) {
      setTransactions((prev) => prev.map((item) => (item.id === mappedTransaction.id ? mappedTransaction : item)));
    }

    return { data: mappedTransaction, error: null };
  }

  // Menghapus satu transaksi
  async function deleteTransaction(transactionId) {
    if (!userId || !transactionId) {
      return { error: new Error("ID transaksi tidak valid.") };
    }

    setError("");

    const { error } = await supabase.from("transactions").delete().eq("id", transactionId).eq("user_id", userId);

    if (error) {
      if (userIdRef.current === userId) {
        setError(error.message);
      }

      return { error };
    }

    if (userIdRef.current === userId) {
      setTransactions((prev) => prev.filter((item) => item.id !== transactionId));
    }

    return { error: null };
  }

  // Menghapus transaksi tabungan berdasarkan target
  async function deleteTransactionsByTargetId(targetId) {
    if (!userId || !targetId) {
      return { error: new Error("ID target tidak valid.") };
    }

    setError("");

    const { error } = await supabase
      .from("transactions")
      .delete()
      .eq("target_id", targetId)
      .eq("user_id", userId)
      .eq("type", "saving");

    if (error) {
      if (userIdRef.current === userId) {
        setError(error.message);
      }

      return { error };
    }

    if (userIdRef.current === userId) {
      setTransactions((prev) => prev.filter((item) => !(item.type === "saving" && item.targetId === targetId)));
    }

    return { error: null };
  }

  return {
    transactions,
    isLoading,
    error,
    refreshTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    deleteTransactionsByTargetId,
  };
}
