import { Badge } from "../../components/ui";
import { formatDate, formatMoney } from "../../utils/format";

const PACE = {
  ON_PACE: { tone: "green", label: "On pace" },
  OVER_PACE: { tone: "amber", label: "Over pace" },
  EXCEEDED: { tone: "red", label: "Limit reached" },
};

/** Burn-rate forecast for one budget (from `forecast` in GET /budgets/overview). */
const ForecastLine = ({ budget }) => {
  const f = budget.forecast;
  const pace = f && PACE[f.paceStatus];
  if (!pace) return null; // NOT_ACTIVE (upcoming / ended) or an older backend without forecasts

  const money = (v) => formatMoney(v, budget.currencyCode);

  return (
    <div className="space-y-1 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
      <div className="flex items-center gap-2">
        <Badge tone={pace.tone}>{pace.label}</Badge>
        {f.paceStatus !== "EXCEEDED" && (
          <span>
            Spending about <strong>{money(f.dailyBurnRate)}</strong>/day
          </span>
        )}
      </div>

      {f.paceStatus === "OVER_PACE" && (
        <p>
          At this pace you&apos;ll spend <strong>{money(f.projectedTotal)}</strong> by {formatDate(budget.endDate)}
          {f.projectedExhaustionDate && (
            <>
              {" "}and run out on <strong>{formatDate(f.projectedExhaustionDate)}</strong>
            </>
          )}
          .
        </p>
      )}

      {f.paceStatus === "ON_PACE" && (
        <p>
          On track to spend about <strong>{money(f.projectedTotal)}</strong> by {formatDate(budget.endDate)}.
        </p>
      )}

      {f.paceStatus !== "EXCEEDED" && (
        <p>
          To stay within budget, keep it under <strong>{money(f.safeDailySpend)}</strong>/day
          {f.daysLeft > 0 ? ` for the next ${f.daysLeft} day${f.daysLeft === 1 ? "" : "s"}.` : " today."}
        </p>
      )}
    </div>
  );
};

export default ForecastLine;
