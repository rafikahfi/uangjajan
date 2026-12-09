import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function UserMenu({ profile, profileLabel = "Profil", onNavigateProfile }) {
  const userName = profile?.name?.trim() || "Teman";
  const profileInitial = userName.charAt(0).toUpperCase();
  const [failedProfilePhoto, setFailedProfilePhoto] = useState("");

  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={onNavigateProfile}
        aria-label={`${profileLabel} ${userName}`}
        className="flex cursor-pointer items-center gap-2 rounded-full bg-brand-surface px-3 py-1.5 text-left transition-colors hover:bg-gray-50 in-data-[theme=dark]:bg-white/5 in-data-[theme=dark]:hover:bg-white/10"
      >
        {profile?.photo && failedProfilePhoto !== profile.photo ? (
          <img
            src={profile.photo}
            alt=""
            aria-hidden="true"
            onError={() => setFailedProfilePhoto(profile.photo)}
            className="h-7 w-7 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-200 text-xs font-bold text-orange-900">
            {profileInitial}
          </span>
        )}

        <span className="leading-tight">
          <span className="block text-sm font-semibold text-brand-dark in-data-[theme=dark]:text-white">
            {userName}
          </span>

          <span className="block text-xs text-brand-muted in-data-[theme=dark]:text-white/70">{profileLabel}</span>
        </span>

        <ChevronDown className="h-3.5 w-3.5 text-brand-muted in-data-[theme=dark]:text-white/75" aria-hidden="true" />
      </button>
    </div>
  );
}
