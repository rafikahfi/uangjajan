import { useState } from "react";
import { ArrowRight, Globe, Mail, Wallet } from "lucide-react";

const FOOTER_NAV_ITEMS = [
  { id: "beranda", label: "Beranda" },
  { id: "transaksi", label: "Transaksi" },
  { id: "target", label: "Target" },
  { id: "laporan", label: "Laporan" },
];

const HELP_INFO = {
  bantuan: {
    title: "Pusat bantuan",
    detail: "Semua data transaksi, target tabungan, dan pengaturan tersimpan lokal di browser kamu.",
  },
  tips: {
    title: "Tips keuangan",
    detail: "Catat pengeluaran kecil harian dan alokasikan porsi tabungan di awal sebelum uang jajan habis.",
  },
  kontak: {
    title: "Hubungi kami",
    detail: "Ada masukan atau kendala fitur? Kirim catatan ke @rkahfiy di Instagram.",
  },
  privasi: {
    title: "Privasi",
    detail: "UangJajan menyimpan preferensi dan catatan keuanganmu di localStorage perangkatmu.",
  },
  ketentuan: {
    title: "Ketentuan",
    detail: "Gunakan UangJajan sebagai alat bantu pencatatan dan perencanaan keuangan pribadi.",
  },
};

const SOCIAL_ACTIONS = [
  {
    id: "bantuan",
    label: "Komunitas dan bantuan UangJajan",
    icon: Globe,
  },
  {
    id: "kontak",
    label: "Email UangJajan",
    icon: Mail,
  },
];

const HELP_NAV_ITEMS = [
  { id: "bantuan", label: "Pusat bantuan" },
  { id: "tips", label: "Tips keuangan" },
  { id: "kontak", label: "Hubungi kami" },
];

const LEGAL_ITEMS = [
  { id: "privasi", label: "Privasi" },
  { id: "ketentuan", label: "Ketentuan" },
];

const INFO_BUTTON_CLASS = "text-white/70 transition-colors hover:text-brand-lime";

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export default function Footer({ activeTab = "beranda", onSelectTab, onOpenTransactionModal }) {
  const [activeNoteKey, setActiveNoteKey] = useState(null);

  const activeNote = activeNoteKey ? HELP_INFO[activeNoteKey] : null;

  function handleNavigateTab(e, tabId) {
    e.preventDefault();
    onSelectTab?.(tabId);
    setActiveNoteKey(null);
    scrollToTop();
  }

  function handleStartAction() {
    if (activeTab === "transaksi" && onOpenTransactionModal) {
      onOpenTransactionModal();
      return;
    }

    onSelectTab?.("transaksi");
    scrollToTop();
  }

  function handleToggleNote(key) {
    setActiveNoteKey((prev) => (prev === key ? null : key));
  }

  return (
    <footer aria-label="Footer UangJajan" className="mt-14 bg-brand-forest text-white">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-28 sm:px-6 md:pb-12 lg:px-8">
        {/* Banner CTA */}
        <div className="relative overflow-hidden rounded-3xl bg-brand-lime px-6 py-8 text-brand-forest shadow-xs sm:px-9 sm:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-16 h-44 w-44 rounded-full border-18 border-brand-forest/10"
          />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold tracking-widest text-brand-forest/80 uppercase">
                LANGKAH KECIL, HASIL BESAR
              </p>

              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-forest sm:text-3xl">
                Bikin uangmu lebih terarah mulai hari ini.
              </h2>
            </div>

            <button
              type="button"
              onClick={handleStartAction}
              className="inline-flex w-fit shrink-0 cursor-pointer items-center gap-2.5 rounded-full bg-brand-forest px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.01] hover:bg-brand-forest/80 active:scale-[0.99]"
            >
              <span>Mulai atur uang</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="mt-12 grid grid-cols-1 gap-10 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Information */}
          <div className="lg:col-span-6">
            <a
              href="#beranda"
              onClick={(e) => handleNavigateTab(e, "beranda")}
              className="inline-flex items-center gap-2.5 text-lg font-bold text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-brand-lime">
                <Wallet className="h-5 w-5" aria-hidden="true" />
              </span>

              <span>UangJajan</span>
            </a>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Teman finansial harian untuk mencatat uang jajan, menabung sesuai target, dan memantau laporan tanpa
              ribet.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              {SOCIAL_ACTIONS.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleNote(item.id)}
                    aria-label={item.label}
                    aria-expanded={activeNoteKey === item.id}
                    aria-controls="footer-info-panel"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Application Navigation */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wider text-white uppercase">UangJajan</h3>

            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleNavigateTab(e, item.id)}
                    aria-current={activeTab === item.id ? "page" : undefined}
                    className={`transition-colors hover:text-brand-lime ${
                      activeTab === item.id ? "font-semibold text-brand-lime" : "text-white/70"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Help Navigation */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wider text-white uppercase">Bantuan</h3>

            <ul className="mt-4 space-y-2.5 text-sm">
              {HELP_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleToggleNote(item.id)}
                    aria-expanded={activeNoteKey === item.id}
                    aria-controls="footer-info-panel"
                    className={`cursor-pointer ${INFO_BUTTON_CLASS}`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Information Panel */}
        {activeNote && (
          <div
            id="footer-info-panel"
            role="status"
            aria-live="polite"
            className="mt-6 flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white/85"
          >
            <div>
              <p className="font-bold text-brand-lime">{activeNote.title}</p>

              <p className="mt-0.5 leading-relaxed text-white/75">{activeNote.detail}</p>
            </div>

            <button
              type="button"
              onClick={() => setActiveNoteKey(null)}
              className="shrink-0 cursor-pointer text-[11px] font-semibold text-white/60 hover:text-white"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Bottom Copyright */}
        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-xs text-white/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} UangJajan. Uangmu, langkahmu.</p>

          <div className="flex items-center gap-5">
            {LEGAL_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleToggleNote(item.id)}
                aria-expanded={activeNoteKey === item.id}
                aria-controls="footer-info-panel"
                className="cursor-pointer transition-colors hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
