import { useMemo } from "react";
import useLocalStorage from "../hooks/useLocalStorage";
import { Moon, Sun } from "lucide-react";
import { computeFinancialMetrics } from "../utils/transactionMetrics";
import SummaryCards from "../components/home/SummaryCards";
import RecentActivityCard from "../components/home/RecentActivityCard";
import GoalAndWeeklyCard from "../components/home/GoalAndWeeklyCard/GoalAndWeeklyCard";

export default function HomePage({
  transactions = [],
  targets = [],
  activeGoal = null,
  profile,
  periodStartDay = 27,
  openingBalance = 0,
  isDarkMode = false,
  onSetTheme,
  onNavigateTab,
  onOpenTransactionModal,
  onOpenCreateTargetModal,
  onOpenDepositModal,
}) {
  const [isBalanceHidden, setIsBalanceHidden] = useLocalStorage("uangjajan_balance_hidden_v1", false);

  const { summary, recentActivities } = useMemo(
    () => computeFinancialMetrics(transactions, targets, periodStartDay, openingBalance),
    [transactions, targets, periodStartDay, openingBalance],
  );

  const hasTargets = Array.isArray(targets) && targets.length > 0;

  const today = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  const greetingDate = today.charAt(0).toUpperCase() + today.slice(1);
  const userName = profile?.name?.trim() || "Teman";

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 md:pb-12 lg:px-8">
      <div className="mb-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-medium text-brand-muted">{greetingDate}</p>

          <button
            type="button"
            onClick={() => onSetTheme(isDarkMode ? "light" : "dark")}
            aria-label={isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            aria-pressed={isDarkMode}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-brand-surface text-brand-dark shadow-2xs transition-colors hover:border-brand-forest/30 hover:bg-brand-bg sm:hidden"
          >
            {isDarkMode ? (
              <Sun className={`h-4 w-4 ${!isDarkMode ? "text-brand-lime" : "text-brand-muted"}`} aria-hidden="true" />
            ) : (
              <Moon className={`h-4 w-4 ${isDarkMode ? "text-brand-lime" : "text-brand-muted"}`} aria-hidden="true" />
            )}
          </button>

          <div
            role="group"
            aria-label="Mode tema"
            className="hidden items-center rounded-full border border-gray-200 bg-brand-surface p-1 sm:inline-flex"
          >
            <button
              type="button"
              onClick={() => onSetTheme("light")}
              aria-label="Mode terang"
              aria-pressed={!isDarkMode}
              className={`inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
                !isDarkMode ? "bg-brand-forest text-brand-surface" : "text-brand-muted hover:text-brand-dark"
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSetTheme("dark")}
              aria-label="Mode gelap"
              aria-pressed={isDarkMode}
              className={`inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
                isDarkMode ? "bg-brand-forest text-white" : "text-brand-muted hover:text-brand-dark"
              }`}
            >
              <Moon className="h-4 w-4" style={{ color: isDarkMode ? "#c8e69a" : undefined }} aria-hidden="true" />
            </button>
          </div>
        </div>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">
          Halo, {userName}! <span className="font-semibold text-brand-muted">Atur uangmu hari ini.</span>
        </h1>
      </div>

      <SummaryCards
        summary={summary}
        isBalanceHidden={isBalanceHidden}
        onToggleBalanceHidden={() => setIsBalanceHidden((prev) => !prev)}
        onOpenTransactionModal={onOpenTransactionModal}
      />

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RecentActivityCard
            activities={recentActivities}
            isBalanceHidden={isBalanceHidden}
            onSeeAll={() => onNavigateTab?.("transaksi")}
            onAddTransaction={onOpenTransactionModal}
          />
        </div>

        <div className="lg:col-span-5">
          <GoalAndWeeklyCard
            targets={targets}
            goal={activeGoal}
            hasTargets={hasTargets}
            isBalanceHidden={isBalanceHidden}
            onCreateTargetClick={() => onOpenCreateTargetModal?.()}
            onAddSaving={(targetItem) => {
              const chosen = targetItem ?? activeGoal;
              if (chosen) onOpenDepositModal?.(chosen);
            }}
            onOpenWeeklyBudget={() => onNavigateTab?.("laporan")}
          />
        </div>
      </div>
    </main>
  );
}
