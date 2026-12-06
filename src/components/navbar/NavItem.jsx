import { Home, Wallet, Target, BarChart3 } from "lucide-react";

const iconMap = {
  home: Home,
  wallet: Wallet,
  target: Target,
  "bar-chart": BarChart3,
};

export default function NavItem({ item, isActive, onSelect, variant = "desktop" }) {
  const IconComponent = iconMap[item.icon];

  if (variant === "mobile") {
    return (
      <button
        type="button"
        onClick={() => onSelect(item.id)}
        aria-current={isActive ? "page" : undefined}
        className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime ${
          isActive ? "bg-nav-active-bg font-semibold text-brand-lime" : "text-nav-inactive hover:text-white"
        }`}
      >
        {IconComponent && <IconComponent className="h-4 w-4" aria-hidden="true" />}
        <span>{item.label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={isActive ? "page" : undefined}
      className={`cursor-pointer rounded-full px-4 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/30 in-data-[theme=dark]:focus-visible:ring-brand-lime/40 ${
        isActive
          ? "bg-brand-forest font-semibold text-white shadow-xs in-data-[theme=dark]:bg-nav-active-bg in-data-[theme=dark]:text-brand-lime"
          : "text-brand-muted hover:text-brand-dark in-data-[theme=dark]:text-white/75 in-data-[theme=dark]:hover:text-white"
      }`}
    >
      {item.label}
    </button>
  );
}
