import { KNOWN_DEFECTS } from "@/lib/defects";

export default function DefectsPage() {
  return (
    <>
      <div className="kicker">Phase 5 · Defect register</div>
      <h1>What failed, why it matters, what to fix.</h1>
      <p className="lede">
        Open items include live-host findings from this lab and historical estimator defects
        that remain retest gates until an authenticated claim run is green.
      </p>
      <div className="sheet">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Sev</th>
              <th>Area</th>
              <th>Observed</th>
              <th>Impact</th>
              <th>Fix</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {KNOWN_DEFECTS.map((d) => (
              <tr key={d.id} className={d.status === "open" && d.severity === "Critical" ? "row-fail" : undefined}>
                <td className="mono">{d.id}</td>
                <td>
                  <span className={`badge ${sev(d.severity)}`}>{d.severity}</span>
                </td>
                <td>{d.area}</td>
                <td>{d.observed}</td>
                <td>{d.impact}</td>
                <td>{d.fix}</td>
                <td>{d.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function sev(s: string) {
  if (s === "Critical") return "crit";
  if (s === "High") return "high";
  if (s === "Medium") return "med";
  return "low";
}
