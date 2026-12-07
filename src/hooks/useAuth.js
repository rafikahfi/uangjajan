import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function useAuth() {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authError, setAuthError] = useState("");

  // Memeriksa session dan mendengarkan perubahan autentikasi
  useEffect(() => {
    let isMounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (!isMounted) return;

      setSession(currentSession);
      setIsLoading(false);
    });

    async function initializeAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (!isMounted) return;

      if (error) {
        setAuthError(error.message);
      } else {
        setSession(data.session);
      }

      setIsLoading(false);
    }

    initializeAuth();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Login sebagai Guest
  async function signInAsGuest() {
    setIsSigningIn(true);
    setAuthError("");

    try {
      // Jangan membuat akun baru jika session sudah tersedia
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (sessionData.session) {
        setSession(sessionData.session);

        return {
          data: sessionData,
          error: null,
        };
      }

      const { data, error } = await supabase.auth.signInAnonymously();

      if (error) throw error;

      setSession(data.session);

      return {
        data,
        error: null,
      };
    } catch (error) {
      setAuthError(error.message || "Gagal masuk sebagai Guest.");

      return {
        data: null,
        error,
      };
    } finally {
      setIsSigningIn(false);
    }
  }

  // Logout
  async function signOut() {
    setIsSigningOut(true);
    setAuthError("");

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setSession(null);

      return { error: null };
    } catch (error) {
      setAuthError(error.message || "Gagal keluar dari akun.");

      return { error };
    } finally {
      setIsSigningOut(false);
    }
  }

  const user = session?.user ?? null;

  const isAnonymous = user?.is_anonymous === true;

  const isGoogleUser =
    user?.app_metadata?.provider === "google" ||
    user?.app_metadata?.providers?.includes("google") ||
    user?.identities?.some((identity) => identity.provider === "google") ||
    false;

  return {
    session,
    user,
    isAuthenticated: Boolean(session),
    isAnonymous,
    isGoogleUser,
    isLoading,
    isSigningIn,
    isSigningOut,
    authError,
    signInAsGuest,
    signOut,
    clearAuthError: () => setAuthError(""),
  };
}
