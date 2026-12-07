import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { mapTargetFromSupabase, mapTargetToSupabase } from "../utils/supabaseMappers";

export default function useTargets(userId, transactions = []) {
  const [rawTargets, setRawTargets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);

  // Refresh target secara manual
  const refreshTargets = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setIsLoading(true);
    setError("");

    if (!userId) {
      setRawTargets([]);
      setIsLoading(false);
      return { error: null };
    }

    const { data, error } = await supabase
      .from("targets")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (requestId !== requestIdRef.current) {
      return { error: null };
    }

    if (error) {
      setError(error.message);
      setRawTargets([]);
    } else {
      setRawTargets(data);
    }

    setIsLoading(false);

    return { error: error || null };
  }, [userId]);

  // Fetch awal dan ketika user berubah
  useEffect(() => {
    let isMounted = true;
    const requestId = ++requestIdRef.current;

    async function fetchInitialTargets() {
      if (!userId) {
        await Promise.resolve();

        if (!isMounted) return;

        setRawTargets([]);
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("targets")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });

      if (!isMounted || requestId !== requestIdRef.current) return;

      if (error) {
        setError(error.message);
        setRawTargets([]);
      } else {
        setError("");
        setRawTargets(data);
      }

      setIsLoading(false);
    }

    fetchInitialTargets();

    return () => {
      isMounted = false;
      requestIdRef.current += 1;
    };
  }, [userId]);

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

    setError("");

    const { data, error } = await supabase
      .from("targets")
      .insert(mapTargetToSupabase(newTarget, userId))
      .select()
      .single();

    if (error) {
      setError(error.message);
      return { error };
    }

    setRawTargets((prev) => [...prev, data]);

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

    setError("");

    const { data, error } = await supabase
      .from("targets")
      .update(mapTargetToSupabase(updatedTarget, userId))
      .eq("id", updatedTarget.id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      setError(error.message);
      return { error };
    }

    setRawTargets((prev) => prev.map((item) => (item.id === data.id ? data : item)));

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

    setError("");

    const { error } = await supabase.from("targets").delete().eq("id", targetId).eq("user_id", userId);

    if (error) {
      setError(error.message);
      return { error };
    }

    setRawTargets((prev) => prev.filter((item) => item.id !== targetId));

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
