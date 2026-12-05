import { useState } from "react";
import { Bell, ChevronDown, UserRound } from "lucide-react";

export default function UserMenu({ userName = "Rafi", profileLabel = "Profil", onNavigateProfile }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleOpenProfile() {
    setIsOpen(false);
    onNavigateProfile?.();
  }

  return (
    <div className="relative flex items-center gap-3">
      <button
        type="button"
        aria-label="Notifikasi"
        className="rounded-full border border-gray-200 bg-brand-surface p-2 text-brand-dark transition-colors hover:bg-gray-50"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={`${profileLabel} ${userName}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full bg-brand-surface px-3 py-1.5 text-left transition-colors hover:bg-gray-50 cursor-pointer"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-200 text-xs font-bold text-orange-900">
          {userName.charAt(0)}
        </span>

        <span className="leading-tight">
          <span className="block text-sm font-semibold text-brand-dark">{userName}</span>
          <span className="block text-xs text-brand-muted">{profileLabel}</span>
        </span>

        <ChevronDown
          className={`h-3.5 w-3.5 text-brand-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute top-full right-0 z-50 mt-3 w-52 overflow-hidden rounded-2xl border border-gray-100 bg-brand-surface p-2 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleOpenProfile}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-brand-dark transition-colors hover:bg-brand-bg cursor-pointer"
          >
            <UserRound className="h-4 w-4 text-brand-forest" aria-hidden="true" />
            <span>Profil & Pengaturan</span>
          </button>
        </div>
      )}
    </div>
  );
}
