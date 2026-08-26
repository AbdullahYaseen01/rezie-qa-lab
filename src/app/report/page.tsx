import { KNOWN_DEFECTS } from "@/lib/defects";
import { goldenComparisonRows } from "@/lib/golden";
import { PRODUCT } from "@/lib/product";
import { RunBar } from "@/components/run-bar";

export default function ReportPage() {
  const rows = goldenComparisonRows();
  const open = KNOWN_DEFECTS.filter((d) => d.status === "open");
  return (
    <>
      <div className="kicker">QA test report · {PRODUCT.name}</div>
      <h1>Release docket.</h1>
      <p className="lede">
        Product {PRODUCT.name} {PRODUCT.version}. Target {PRODUCT.liveUrl}. Tester: QA Lab.
        Run the suite for live evidence, then print this page.
      </p>
      <RunBar />
      <div className="sheet" style={{ marginTop: 24 }}>
        <h2>1. Objective</h2>
        <p>
          Determine whether the Rezie claims workspace converts property data, room measurements,
          supporting documents, and water-loss photographs into a complete, correctly quantified
          multi-room scope — and whether the public Vercel host honors auth, branding, and
          security contracts.
        </p>
        <h2>2. Expected vs actual (golden engine)</h2>
        <table>
          <thead>
            <tr>
              <th>Area</th>
              <th>Expected</th>
              <th>Actual</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.area} className={r.pass ? "row-pass" : "row-fail"}>
                <td>{r.area}</td>
                <td>{r.expected}</td>
                <td>{r.actual}</td>
                <td>{r.pass ? "PASS" : "FAIL"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>3. Defect register (open)</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Sev</th>
              <th>Area</th>
              <th>Observed</th>
              <th>Fix</th>
            </tr>
          </thead>
          <tbody>
            {open.map((d) => (
              <tr key={d.id}>
                <td className="mono">{d.id}</td>
                <td>{d.severity}</td>
                <td>{d.area}</td>
                <td>{d.observed}</td>
                <td>{d.fix}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>4. Diagnostic priorities</h2>
        <ol className="steps">
          <li>Remove demo credentials from production signup first-paint HTML.</li>
          <li>Unify login and signup; add forgot-password on the login card.</li>
          <li>Retest photo detection on a live authenticated claim (QA-H001).</li>
          <li>Retest multi-room aggregation on a live claim (QA-H002).</li>
          <li>Confirm analyze / extract / estimate API payloads persist provenance.</li>
        </ol>
        <h2>5. Retest acceptance</h2>
        <p>
          Same golden claim. Extraction 392 SF. Rooms Kitchen, Hallway, Living Room. Air movers
          10–12 for 3 days. 1 LGR. No mold/cabinet/appliance/ceiling/hardwood auto-add. No
          pricing in scope-only mode. CSV includes room_id, cause, evidence_source, quantity,
          unit, duration_days, work_code, notes. Public HTML contains no password values.
        </p>
        <h2>6. Sign-off</h2>
        <p className="mono" style={{ fontSize: 13 }}>
          QA Tester: ______________________ Date: __________
          <br />
          Dev lead: ______________________ Date: __________
          <br />
          Decision: [ ] APPROVED [ ] CONDITIONAL [ ] BLOCKED
        </p>
      </div>
    </>
  );
}
