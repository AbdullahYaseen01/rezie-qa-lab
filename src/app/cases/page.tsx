import Link from "next/link";
import { TEST_CASES } from "@/lib/test-cases";

export default function CasesPage() {
  return (
    <>
      <div className="kicker">Phase 2 · Test generation</div>
      <h1>Twenty-five cases. Happy, edge, negative, live.</h1>
      <p className="lede">
        Automated cases execute in the runner. Manual cases stay in the docket for authenticated
        claim flows that this lab cannot sign into.
      </p>
      <div className="sheet">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Req</th>
              <th>Kind</th>
              <th>Sev</th>
              <th>Auto</th>
            </tr>
          </thead>
          <tbody>
            {TEST_CASES.map((t) => (
              <tr key={t.id}>
                <td className="mono">
                  <Link href={`/cases/${t.id}`}>{t.id}</Link>
                </td>
                <td>
                  <Link href={`/cases/${t.id}`}>{t.title}</Link>
                </td>
                <td className="mono">{t.reqId}</td>
                <td>{t.kind}</td>
                <td>
                  <span className={`badge ${sev(t.severity)}`}>{t.severity}</span>
                </td>
                <td>{t.automated ? "yes" : "manual"}</td>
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
