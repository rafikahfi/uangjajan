import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { mapTransactionFromSupabase, mapTransactionToSupabase } from "../utils/supabaseMappers";

export default function useTransactions(userId) {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);

  // Refresh transaksi secara manual
  const refreshTransactions = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setIsLoading(true);
    setError("");

    if (!userId) {
      setTransactions([]);
      setIsLoading(false);
      return { error: null };
    }

    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });

    if (requestId !== requestIdRef.current) {
      return { error: null };
    }

    if (error) {
      setError(error.message);
      setTransactions([]);
    } else {
      setTransactions(data.map(mapTransactionFromSupabase));
    }

    setIsLoading(false);

    return { error: error || null };
  }, [userId]);

  // Fetch awal dan ketika user berubah
  useEffect(() => {
    let isMounted = true;
    const requestId = ++requestIdRef.current;

    async function fetchInitialTransactions() {
      if (!userId) {
        await Promise.resolve();

        if (!isMounted) return;

        setTransactions([]);
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false });

      if (!isMounted || requestId !== requestIdRef.current) return;

      if (error) {
        setError(error.message);
        setTransactions([]);
      } else {
        setError("");
        setTransactions(data.map(mapTransactionFromSupabase));
      }

      setIsLoading(false);
    }

    fetchInitialTransactions();

    return () => {
      isMounted = false;
      requestIdRef.current += 1;
    };
  }, [userId]);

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
      setError(error.message);
      return { error };
    }

    const mappedTransaction = mapTransactionFromSupabase(data);

    setTransactions((prev) => [mappedTransaction, ...prev]);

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
      setError(error.message);
      return { error };
    }

    const mappedTransaction = mapTransactionFromSupabase(data);

    setTransactions((prev) => prev.map((item) => (item.id === mappedTransaction.id ? mappedTransaction : item)));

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
      setError(error.message);
      return { error };
    }

    setTransactions((prev) => prev.filter((item) => item.id !== transactionId));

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
      setError(error.message);
      return { error };
    }

    setTransactions((prev) => prev.filter((item) => !(item.type === "saving" && item.targetId === targetId)));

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
