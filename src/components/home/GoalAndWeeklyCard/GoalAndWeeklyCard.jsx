import ActiveGoalCard from "./ActiveGoalCard";
import WeeklyBudgetCard from "./WeeklyBudgetCard";

export default function GoalAndWeeklyCard({
  targets = [],
  goal,
  isBalanceHidden = false,
  onCreateTargetClick,
  onAddSaving,
  onOpenWeeklyBudget,
}) {
  return (
    <div className="flex flex-col gap-5">
      <ActiveGoalCard
        targets={targets}
        goal={goal}
        isBalanceHidden={isBalanceHidden}
        onCreateTargetClick={onCreateTargetClick}
        onAddSaving={onAddSaving}
      />

      <WeeklyBudgetCard onOpenWeeklyBudget={onOpenWeeklyBudget} />
    </div>
  );
}
