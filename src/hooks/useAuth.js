import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

// Membaca error OAuth dari URL callback Supabase
function getOAuthCallbackError() {
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));

  const errorCode = hashParams.get("error_code") || searchParams.get("error_code");

  const errorDescription = hashParams.get("error_description") || searchParams.get("error_description");

  const error = hashParams.get("error") || searchParams.get("error");

  if (!errorCode && !errorDescription && !error) {
    return null;
  }

  return {
    code: errorCode,
    message: errorDescription || error || "",
  };
}

// Membersihkan parameter error callback tanpa menghapus parameter lain
function cleanOAuthCallbackError() {
  const url = new URL(window.location.href);

  ["error", "error_code", "error_description", "error_uri"].forEach((key) => {
    url.searchParams.delete(key);
  });

  const hashParams = new URLSearchParams(url.hash.replace(/^#/, ""));

  ["error", "error_code", "error_description", "error_uri"].forEach((key) => {
    hashParams.delete(key);
  });

  const remainingHash = hashParams.toString();

  url.hash = remainingHash ? `#${remainingHash}` : "";

  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

export default function useAuth() {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningInGoogle, setIsSigningInGoogle] = useState(false);
  const [isLinkingGoogle, setIsLinkingGoogle] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [authError, setAuthError] = useState(() => {
    const callbackError = getOAuthCallbackError();

    if (!callbackError) return "";

    if (
      callbackError.code === "identity_already_exists" ||
      callbackError.message.toLowerCase().includes("identity is already linked")
    ) {
      return "Akun Google ini sudah terdaftar pada akun lain. Akun Guest kamu tetap aman dan masih bisa digunakan.";
    }

    return callbackError.message || "Gagal menghubungkan akun Google.";
  });

  const [accountDeleted, setAccountDeleted] = useState(false);

  // Memeriksa session dan mendengarkan perubahan autentikasi
  useEffect(() => {
    let isMounted = true;

    // Periksa error callback sebelum mengambil session
    // Memeriksa apakah terdapat error callback OAuth
    const callbackError = getOAuthCallbackError();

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

      if (callbackError) {
        cleanOAuthCallbackError();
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

  // Login menggunakan Google
  async function signInWithGoogle() {
    setIsSigningInGoogle(true);
    setAuthError("");

    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (sessionData.session) {
        throw new Error("Session sudah tersedia. Gunakan fitur hubungkan akun Google jika Anda masuk sebagai Guest.");
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) throw error;

      return {
        data,
        error: null,
      };
    } catch (error) {
      setAuthError(error.message || "Gagal masuk menggunakan Google.");

      return {
        data: null,
        error,
      };
    } finally {
      setIsSigningInGoogle(false);
    }
  }

  // Menghubungkan akun Guest dengan Google
  async function linkGoogleIdentity() {
    setIsLinkingGoogle(true);
    setAuthError("");

    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const currentUser = sessionData.session?.user;

      if (!currentUser) {
        throw new Error("Session tidak ditemukan. Silakan masuk kembali.");
      }

      if (!currentUser.is_anonymous) {
        throw new Error("Fitur ini hanya tersedia untuk pengguna Guest.");
      }

      const { data, error } = await supabase.auth.linkIdentity({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;

      if (!data?.url) {
        throw new Error("URL autentikasi Google tidak berhasil dibuat.");
      }

      window.location.assign(data.url);

      return {
        data,
        error: null,
      };
    } catch (error) {
      setAuthError(error.message || "Gagal menghubungkan akun Google.");

      return {
        data: null,
        error,
      };
    } finally {
      setIsLinkingGoogle(false);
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

  // Menghapus akun beserta seluruh data pengguna
  // Menghapus akun beserta seluruh data pengguna

  // Menghapus akun beserta seluruh data pengguna
  async function deleteAccount() {
    setIsDeletingAccount(true);
    setAuthError("");
    setAccountDeleted(false);

    try {
      const { data, error } = await supabase.functions.invoke("delete-account");

      if (error) {
        let errorMessage = error.message || "Gagal menghapus akun.";

        // Membaca pesan error dari response Edge Function
        if (error.context && typeof error.context.clone === "function") {
          try {
            const responseData = await error.context.clone().json();

            errorMessage = responseData?.error || responseData?.message || errorMessage;
          } catch {
            // Gunakan pesan error bawaan jika response bukan JSON
          }
        }

        throw new Error(errorMessage);
      }

      if (!data?.success) {
        throw new Error(data?.error || "Gagal menghapus akun.");
      }

      // Hapus session lokal karena akun Auth sudah dihapus
      try {
        const { error: signOutError } = await supabase.auth.signOut({
          scope: "local",
        });

        if (signOutError) {
          console.error("Gagal membersihkan session lokal:", signOutError);
        }
      } catch (signOutError) {
        console.error("Gagal membersihkan session lokal:", signOutError);
      } finally {
        setSession(null);
        setAccountDeleted(true);
      }

      return {
        data,
        error: null,
      };
    } catch (error) {
      const errorMessage = error.message || "Gagal menghapus akun.";

      setAuthError(errorMessage);

      return {
        data: null,
        error: new Error(errorMessage),
      };
    } finally {
      setIsDeletingAccount(false);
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
    isSigningInGoogle,
    isLinkingGoogle,
    isSigningOut,
    isDeletingAccount,
    accountDeleted,
    authError,
    signInAsGuest,
    signInWithGoogle,
    linkGoogleIdentity,
    signOut,
    deleteAccount,
    clearAuthError: () => setAuthError(""),
  };
}
