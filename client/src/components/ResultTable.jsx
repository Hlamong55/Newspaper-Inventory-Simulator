
const MAX_ROWS = 500;

const dayColor = {
  Good: "bg-emerald-100 text-emerald-800",
  Fair: "bg-amber-200 text-amber-800",
  Poor: "bg-red-200 text-rose-800",
};

// Format LCG random digits (00-99)
function formatDigit(digit) {
  if (!Number.isInteger(digit) || digit < 0 || digit > 99) {
    return "—";
  }

  return String(digit).padStart(2, "0");
}

// Format currency
function money(value) {
  return `$${Number(value ?? 0).toFixed(2)}`;
}

export default function ResultTable({ rows = [] }) {
  const shown = rows.slice(0, MAX_ROWS);

  // Check if backend provides LCG digits
  const hasLCGDigits = shown.every(
    (r) =>
      Number.isInteger(r.dayDigit) &&
      Number.isInteger(r.demandDigit)
  );

  const th =
    "sticky top-0 z-10 bg-slate-100 px-3 py-2 text-right font-semibold whitespace-nowrap first:text-left";

  const td =
    "px-3 py-3 text-right border-t border-slate-200 tabular-nums whitespace-nowrap first:text-left";

  return (
    <div className="space-y-3">

      {!hasLCGDigits && shown.length > 0 && (
        <p
          role="alert"
          className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
        >
          LCG digits are missing. Please verify that
          the backend simulation.js has been updated
          and restart the backend server.
        </p>
      )}

      {/* Simulation Results Table */}
      <div
        className="overflow-auto rounded-lg border border-slate-200"
        style={{
          maxHeight: rows.length > 20 ? "950px" : "none",
        }}
      >
        <table className="w-full min-w-max text-sm">
          <thead>
            <tr>
              <th className={th}>Day</th>
              <th className={th}>Random (day)</th>
              <th className={th}>Day type</th>
              <th className={th}>Random (demand)</th>
              <th className={th}>Demand</th>
              <th className={th}>Revenue</th>
              <th className={th}>Lost profit</th>
              <th className={th}>Salvage</th>
              <th className={th}>Daily profit</th>
            </tr>
          </thead>

          <tbody>
            {shown.map((r) => (
              <tr
                key={r.day}
                className="hover:bg-slate-50"
              >
                <td className={td}>
                  {r.day}
                </td>

                <td className={`${td} font-semibold`}>
                  {formatDigit(r.dayDigit)}
                </td>

                <td className={td}>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      dayColor[r.dayType] ??
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {r.dayType}
                  </span>
                </td>

                <td className={`${td} font-semibold`}>
                  {formatDigit(r.demandDigit)}
                </td>

                <td className={td}>
                  {r.demand}
                </td>

                <td className={td}>
                  {money(r.revenue)}
                </td>

                <td className={td}>
                  {money(r.lostProfit)}
                </td>

                <td className={td}>
                  {money(r.salvage)}
                </td>

                <td className={`${td} font-semibold`}>
                  {money(r.profit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Large Simulation Notice */}
      {rows.length > MAX_ROWS && (
        <p className="mt-2 text-xs text-slate-500">
          Showing the first {MAX_ROWS} of {rows.length} days.
          Totals above include all simulated days.
        </p>
      )}

    </div>
  );
}
