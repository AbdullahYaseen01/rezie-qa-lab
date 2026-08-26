import { REQUIREMENTS } from "@/lib/requirements";
import { casesForReq } from "@/lib/test-cases";

export default function RtmPage() {
  return (
    <>
      <div className="kicker">Phase 1 · Requirement intake</div>
      <h1>Requirements traceability matrix.</h1>
      <p className="lede">
        Parsed from the Rezie product contract: Next.js claims workspace, estimator geometry,
        document readiness, approve-gate, and public auth surface on Vercel.
      </p>
      <div className="sheet">
        <table>
          <thead>
            <tr>
              <th>Req</th>
              <th>Title</th>
              <th>Area</th>
              <th>Acceptance</th>
              <th>Tests</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {REQUIREMENTS.map((r) => (
              <tr key={r.id}>
                <td className="mono">{r.id}</td>
                <td>
                  <strong>{r.title}</strong>
                  <div className="muted" style={{ marginTop: 4, fontSize: 12 }}>
                    {r.description}
                  </div>
                </td>
                <td>{r.area}</td>
                <td>
                  {r.acceptance.slice(0, 2).join("; ")}
                  {r.acceptance.length > 2 ? `; +${r.acceptance.length - 2}` : ""}
                </td>
                <td className="mono">{casesForReq(r.id).map((t) => t.id).join(", ")}</td>
                <td>
                  <span className={`badge ${pri(r.priority)}`}>{r.priority}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function pri(p: string) {
  if (p === "Critical") return "crit";
  if (p === "High") return "high";
  if (p === "Medium") return "med";
  return "low";
}
