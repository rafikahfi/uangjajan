import { useState } from "react";
import { Bell, X, CheckCheck, AlertTriangle, Trophy, TrendingUp, PiggyBank, Info } from "lucide-react";
import logo from "../../assets/uangjajanlogo.png";
import { NAV_ITEMS } from "../../constants/navItems";
import NavItem from "./NavItem";
import UserMenu from "./UserMenu";

const NOTIFICATION_ICONS = {
  budget: AlertTriangle,
  target: Trophy,
  expense: TrendingUp,
  "saving-reminder": PiggyBank,
};

const NOTIFICATION_COLORS = {
  budget: "bg-amber-100 text-amber-700",
  target: "bg-emerald-100 text-emerald-700",
  expense: "bg-orange-100 text-orange-700",
  "saving-reminder": "bg-blue-100 text-blue-700",
};

function formatNotificationDate(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Navbar({
  activeTab,
  onSelectTab,
  profile,
  notifications = [],
  unreadCount = 0,
  onMarkNotificationAsRead,
  onMarkAllNotificationsAsRead,
}) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [failedProfilePhoto, setFailedProfilePhoto] = useState("");

  const userName = profile?.name?.trim() || "Teman";
  const profileInitial = userName.charAt(0).toUpperCase();

  function handleLogoClick(e) {
    e.preventDefault();
    onSelectTab("beranda");
    setIsNotificationOpen(false);
  }

  function handleOpenProfile() {
    onSelectTab("profil");
    setIsNotificationOpen(false);
  }

  function handleToggleNotifications() {
    setIsNotificationOpen((prev) => !prev);
  }

  function handleMarkAsRead(notificationId) {
    onMarkNotificationAsRead?.(notificationId);
  }

  function handleMarkAllAsRead() {
    onMarkAllNotificationsAsRead?.();
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-brand-surface/95 px-4 py-3.5 shadow-2xs backdrop-blur-xs transition-colors sm:px-6 lg:px-8 in-data-[theme=dark]:border-white/10 in-data-[theme=dark]:bg-brand-forest/95 in-data-[theme=dark]:text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-8">
            <a
              href="#beranda"
              onClick={handleLogoClick}
              className="flex items-center gap-2.5 text-lg font-bold text-brand-dark in-data-[theme=dark]:text-white"
            >
              <img src={logo} alt="Logo UangJajan" className="h-9 w-9 object-contain" />

              <span>UangJajan</span>
            </a>

            <nav aria-label="Navigasi Utama" className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map((item) => (
                <NavItem
                  key={item.id}
                  item={item}
                  isActive={activeTab === item.id}
                  onSelect={onSelectTab}
                  variant="desktop"
                />
              ))}
            </nav>
          </div>

          <div className="relative flex items-center gap-2 md:gap-3">
            {/* Notification button */}
            <button
              type="button"
              onClick={handleToggleNotifications}
              aria-label={`Notifikasi${unreadCount > 0 ? `, ${unreadCount} belum dibaca` : ""}`}
              aria-expanded={isNotificationOpen}
              aria-controls="notification-dropdown"
              className="relative cursor-pointer rounded-full border border-gray-200 bg-brand-surface p-2 text-brand-dark transition-colors hover:bg-gray-50 in-data-[theme=dark]:border-white/15 in-data-[theme=dark]:bg-white/5 in-data-[theme=dark]:text-white in-data-[theme=dark]:hover:bg-white/10"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />

              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {/* Notification dropdown */}
            {isNotificationOpen && (
              <div
                id="notification-dropdown"
                className="absolute top-full right-0 z-50 mt-3 flex max-h-[min(70vh,520px)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-gray-100 bg-brand-surface text-brand-dark shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3.5">
                  <div>
                    <h2 className="text-sm font-bold text-brand-dark">Notifikasi</h2>

                    <p className="mt-0.5 text-xs text-brand-muted">
                      {unreadCount > 0 ? `${unreadCount} notifikasi belum dibaca` : "Semua notifikasi sudah dibaca"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsNotificationOpen(false)}
                    aria-label="Tutup notifikasi"
                    className="cursor-pointer rounded-full p-1.5 text-brand-muted transition-colors hover:bg-gray-100 hover:text-brand-dark"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {notifications.length > 0 && unreadCount > 0 && (
                  <div className="flex justify-end border-b border-gray-100 px-4 py-2">
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand-forest transition-colors hover:text-brand-dark"
                    >
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Tandai semua dibaca
                    </button>
                  </div>
                )}

                <div className="overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-10 text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                        <Bell className="h-5 w-5" aria-hidden="true" />
                      </span>

                      <p className="text-sm font-semibold text-brand-dark">Belum ada notifikasi</p>

                      <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                        Informasi terbaru tentang aktivitas keuanganmu akan muncul di sini.
                      </p>
                    </div>
                  ) : (
                    [...notifications]
                      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .map((notification) => {
                        const IconComponent = NOTIFICATION_ICONS[notification.type] || Info;

                        const iconColor = NOTIFICATION_COLORS[notification.type] || "bg-gray-100 text-gray-600";

                        return (
                          <button
                            key={notification.id}
                            type="button"
                            onClick={() => handleMarkAsRead(notification.id)}
                            className={`flex w-full cursor-pointer gap-3 border-b border-gray-100 px-4 py-3.5 text-left transition-colors hover:bg-gray-50 ${
                              !notification.isRead ? "bg-brand-bg/60" : ""
                            }`}
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconColor}`}
                            >
                              <IconComponent className="h-4 w-4" aria-hidden="true" />
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="flex items-start justify-between gap-2">
                                <span className="text-xs leading-relaxed font-bold text-brand-dark">
                                  {notification.title}
                                </span>

                                {!notification.isRead && (
                                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-forest" />
                                )}
                              </span>

                              <span className="mt-1 block text-xs leading-relaxed text-brand-muted">
                                {notification.message}
                              </span>

                              <span className="mt-2 block text-[10px] text-brand-muted">
                                {formatNotificationDate(notification.createdAt)}
                              </span>
                            </span>
                          </button>
                        );
                      })
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="border-t border-gray-100 px-4 py-2.5">
                    <p className="text-center text-[11px] text-brand-muted">
                      Menampilkan {notifications.length} notifikasi
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Desktop profile */}
            <div className="hidden md:block">
              <UserMenu profile={profile} onNavigateProfile={handleOpenProfile} />
            </div>

            {/* Mobile profile */}
            <button
              type="button"
              onClick={handleOpenProfile}
              aria-label={`Buka profil ${userName}`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-orange-200 text-xs font-bold text-orange-900 transition-opacity hover:opacity-80 md:hidden"
            >
              {profile?.photo && failedProfilePhoto !== profile.photo ? (
                <img
                  src={profile.photo}
                  alt=""
                  aria-hidden="true"
                  onError={() => setFailedProfilePhoto(profile.photo)}
                  className="h-full w-full object-cover"
                />
              ) : (
                profileInitial
              )}
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Navigasi mobile"
        className="fixed right-4 bottom-4 left-4 z-50 flex justify-around rounded-2xl bg-brand-forest p-2 shadow-lg md:hidden"
      >
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.id} item={item} isActive={activeTab === item.id} onSelect={onSelectTab} variant="mobile" />
        ))}
      </nav>
    </>
  );
}
