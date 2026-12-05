import { ChevronDown } from "lucide-react";

export default function UserMenu({ userName = "Rafi", profileLabel = "Profil", onNavigateProfile }) {
  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={onNavigateProfile}
        aria-label={`${profileLabel} ${userName}`}
        className="flex cursor-pointer items-center gap-2 rounded-full bg-brand-surface px-3 py-1.5 text-left transition-colors hover:bg-gray-50"
      >
        <span className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-orange-200 text-xs font-bold text-orange-900">
          {userName.charAt(0)}
        </span>

        <span className="leading-tight">
          <span className="block text-sm font-semibold text-brand-dark">{userName}</span>
          <span className="block text-xs text-brand-muted">{profileLabel}</span>
        </span>

        <ChevronDown className="h-3.5 w-3.5 text-brand-muted" aria-hidden="true" />
      </button>
    </div>
  );
}
