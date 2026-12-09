import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";

import { mapTargetFromSupabase, mapTargetToSupabase } from "../utils/supabaseMappers";

export default function useTargets(userId, transactions = []) {
  const [rawTargets, setRawTargets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);
  const userIdRef = useRef(userId);

  // Mengambil target dari Supabase
  const refreshTargets = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!userId) {
      setRawTargets([]);
      setIsLoading(false);
      setError("");

      return { error: null };
    }

    setIsLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("targets")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Abaikan respons jika request sudah tidak relevan.
      if (requestId !== requestIdRef.current || userIdRef.current !== userId) {
        return { error: null };
      }

      setRawTargets(data);

      return { error: null };
    } catch (error) {
      console.error("Gagal mengambil target:", error);

      if (requestId === requestIdRef.current && userIdRef.current === userId) {
        setError(error.message);
        setRawTargets([]);
      }

      return { error };
    } finally {
      if (requestId === requestIdRef.current && userIdRef.current === userId) {
        setIsLoading(false);
      }
    }
  }, [userId]);

  // Mengambil target saat pertama kali dimuat dan ketika user berubah
  useEffect(() => {
    userIdRef.current = userId;

    Promise.resolve().then(() => {
      refreshTargets();
    });

    return () => {
      // Membatalkan validitas request ketika user berubah atau hook dilepas.
      requestIdRef.current += 1;
    };
  }, [userId, refreshTargets]);

  // Menghitung progres target berdasarkan transaksi tabungan
  const targets = useMemo(
    () => rawTargets.map((target) => mapTargetFromSupabase(target, transactions)),
    [rawTargets, transactions],
  );

  // Membuat target baru
  async function createTarget(newTarget) {
    if (!userId || !newTarget) {
      return { error: new Error("User atau data target tidak ditemukan.") };
    }

    if (userIdRef.current === userId) {
      setError("");
    }

    const { data, error } = await supabase
      .from("targets")
      .insert(mapTargetToSupabase(newTarget, userId))
      .select()
      .single();

    if (error) {
      if (userIdRef.current === userId) {
        setError(error.message);
      }

      return { error };
    }

    if (userIdRef.current === userId) {
      setRawTargets((prev) => [...prev, data]);
    }

    return {
      data: mapTargetFromSupabase(data, transactions),
      error: null,
    };
  }

  // Mengedit informasi target
  async function updateTarget(updatedTarget) {
    if (!userId || !updatedTarget?.id) {
      return { error: new Error("Data target tidak valid.") };
    }

    if (userIdRef.current === userId) {
      setError("");
    }

    const { data, error } = await supabase
      .from("targets")
      .update(mapTargetToSupabase(updatedTarget, userId))
      .eq("id", updatedTarget.id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      if (userIdRef.current === userId) {
        setError(error.message);
      }

      return { error };
    }

    if (userIdRef.current === userId) {
      setRawTargets((prev) => prev.map((item) => (item.id === data.id ? data : item)));
    }

    return {
      data: mapTargetFromSupabase(data, transactions),
      error: null,
    };
  }

  // Menghapus target
  async function deleteTarget(targetId) {
    if (!userId || !targetId) {
      return { error: new Error("ID target tidak valid.") };
    }

    if (userIdRef.current === userId) {
      setError("");
    }

    const { error } = await supabase.from("targets").delete().eq("id", targetId).eq("user_id", userId);

    if (error) {
      if (userIdRef.current === userId) {
        setError(error.message);
      }

      return { error };
    }

    if (userIdRef.current === userId) {
      setRawTargets((prev) => prev.filter((item) => item.id !== targetId));
    }

    return { error: null };
  }

  return {
    targets,
    isLoading,
    error,
    refreshTargets,
    createTarget,
    updateTarget,
    deleteTarget,
  };
}
