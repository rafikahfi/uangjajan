import { ChevronDown } from "lucide-react";

export default function UserMenu({ userName = "Rafi", profileLabel = "Profil", onNavigateProfile }) {
  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={onNavigateProfile}
        aria-label={`${profileLabel} ${userName}`}
        className="flex cursor-pointer items-center gap-2 rounded-full bg-brand-surface px-3 py-1.5 text-left transition-colors hover:bg-gray-50 [[data-theme=dark]_&]:bg-white/5 [[data-theme=dark]_&]:hover:bg-white/10"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-200 text-xs font-bold text-orange-900">
          {userName.charAt(0)}
        </span>

        <span className="leading-tight">
          <span className="block text-sm font-semibold text-brand-dark [[data-theme=dark]_&]:text-white">
            {userName}
          </span>
          <span className="block text-xs text-brand-muted [[data-theme=dark]_&]:text-white/70">{profileLabel}</span>
        </span>

        <ChevronDown className="h-3.5 w-3.5 text-brand-muted [[data-theme=dark]_&]:text-white/75" aria-hidden="true" />
      </button>
    </div>
  );
}
