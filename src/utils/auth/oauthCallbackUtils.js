export function getOAuthCallbackError() {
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

export function getOAuthCallbackErrorMessage(callbackError) {
  if (!callbackError) return "";

  if (
    callbackError.code === "identity_already_exists" ||
    callbackError.message.toLowerCase().includes("identity is already linked")
  ) {
    return "Akun Google ini sudah terdaftar pada akun lain. Akun Guest kamu tetap aman dan masih bisa digunakan.";
  }

  return callbackError.message || "Gagal menghubungkan akun Google.";
}

// Membersihkan parameter error callback tanpa menghapus parameter lain
export function cleanOAuthCallbackError() {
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
