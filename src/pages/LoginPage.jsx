import logo from "../assets/uangjajanlogo.png";

export default function LoginPage({
  onGoogleLogin,
  onGuestLogin,
  isSigningIn,
  isSigningInGoogle,
  authError,
  accountDeleted,
}) {
  const isLoading = isSigningIn || isSigningInGoogle;

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-bg px-5 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-xl shadow-brand-forest/10">
        {/* Header */}
        <div className="flex flex-col items-center bg-brand-forest px-6 py-10 text-center">
          <img src={logo} alt="Logo UangJajan" className="h-16 w-16 object-contain" />

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">UangJajan</h1>

          <p className="mt-2 text-sm text-white/75">Kelola uangmu, capai tujuanmu.</p>
        </div>

        {/* Login Form */}
        <div className="px-6 py-8 sm:px-8">
          {accountDeleted && (
            <div
              role="status"
              className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-left text-sm text-green-700"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="mt-0.5 h-5 w-5 shrink-0"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5 9.5 17 19 7.5" />
              </svg>

              <div>
                <p className="font-semibold">Akun berhasil dihapus</p>
                <p className="mt-1 text-xs leading-relaxed text-green-600">
                  Akun dan seluruh data terkait berhasil dihapus secara permanen.
                </p>
              </div>
            </div>
          )}

          <div className="mt-7 space-y-3">
            <button
              type="button"
              onClick={onGoogleLogin}
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-brand-dark transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isSigningInGoogle ? (
                "Menghubungkan ke Google..."
              ) : (
                <>
                  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.72 7.18l7.28 5.65c4.25-3.92 6.48-9.69 6.48-17.3Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.28-5.65c-2.02 1.35-4.61 2.15-8.62 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                    />
                  </svg>
                  Masuk dengan Google
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onGuestLogin}
              disabled={isLoading}
              className="w-full rounded-xl bg-brand-forest px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isSigningIn ? "Membuat akun..." : "Mulai sebagai Guest"}
            </button>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {authError}
            </div>
          )}

          <div className="mt-6 rounded-xl bg-brand-bg p-4">
            <p className="text-xs leading-relaxed text-brand-muted">
              <span className="font-semibold text-brand-dark">Tentang akun Guest</span>
              <br />
              Kamu bisa langsung menggunakan seluruh fitur UangJajan tanpa Google. Hubungkan akun Google nantinya agar
              data dapat disinkronkan dan akun lebih mudah dipulihkan.
            </p>
          </div>

          <p className="mt-7 text-center text-xs text-brand-muted">Kelola keuangan dengan lebih bijak.</p>
        </div>
      </div>
    </main>
  );
}
