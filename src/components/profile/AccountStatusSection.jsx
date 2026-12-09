import { LogIn, RefreshCcw, ShieldCheck } from "lucide-react";

export default function AccountStatusSection({
  isAnonymous,
  isGoogleUser,
  isLinkingGoogle,
  handleLinkGoogle,
  googleLinkError,
  authError,
}) {
  return (
    <section className="mt-5 rounded-3xl border border-gray-100 bg-brand-surface p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-bg text-brand-forest">
          {isAnonymous ? (
            <LogIn className="h-5 w-5" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          )}
        </span>

        <div>
          <h2 className="font-bold text-brand-dark">Status akun</h2>
          <p className="mt-0.5 text-xs text-brand-muted">
            {isAnonymous
              ? "Akunmu masih menggunakan mode Guest."
              : isGoogleUser
                ? "Akunmu sudah terhubung dengan Google."
                : "Akunmu sudah terautentikasi."}
          </p>
        </div>
      </div>

      {isAnonymous && (
        <>
          <div className="mt-4 rounded-2xl bg-brand-bg p-4">
            <p className="text-sm font-semibold text-brand-dark">Hubungkan akun Google</p>
            <p className="mt-1 text-xs leading-relaxed text-brand-muted">
              Hubungkan akun Google agar akun Guest-mu memiliki akses pemulihan dan dapat digunakan di perangkat lain.
              Data keuangan dan profil yang sudah dibuat tetap menggunakan akun yang sama.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLinkGoogle}
            disabled={isLinkingGoogle}
            className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-forest px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-forest/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLinkingGoogle ? (
              <>
                <RefreshCcw className="h-4 w-4 animate-spin" aria-hidden="true" />
                Menghubungkan...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Login dengan Google
              </>
            )}
          </button>

          {(googleLinkError || authError) && (
            <p role="alert" className="mt-3 text-xs font-medium text-red-600">
              {googleLinkError || authError}
            </p>
          )}
        </>
      )}

      {isGoogleUser && (
        <div className="mt-4 rounded-2xl bg-brand-bg p-4">
          <p className="text-sm font-semibold text-emerald-700">Akun Google terhubung</p>
          <p className="mt-1 text-xs leading-relaxed text-brand-muted">
            Akunmu sudah terhubung dengan Google dan dapat digunakan untuk login kembali.
          </p>
        </div>
      )}
    </section>
  );
}
