import { GOLDEN_CLAIM, goldenComparisonRows, runGoldenFixture } from "@/lib/golden";

export default function GoldenPage() {
  const results = runGoldenFixture();
  const rows = goldenComparisonRows();
  const failed = results.filter((r) => r.status === "fail").length;
  return (
    <>
      <div className="kicker">Automated regression fixture</div>
      <h1>Golden claim {GOLDEN_CLAIM.id}.</h1>
      <p className="lede">
        Dishwasher connector failure. Class 2. Property {GOLDEN_CLAIM.propertySf} SF, affected{" "}
        {GOLDEN_CLAIM.expected.extractionSf} SF. Kitchen / Hallway / Living Room. This fixture
        must pass before every release. A room omitted or a quantity off by more than zero on
        these known answers is a build failure.
      </p>
      <div style={{ margin: "12px 0 22px" }}>
        <span className={`stamp ${failed ? "fail" : "pass"}`}>{failed ? "FAIL" : "PASS"}</span>
      </div>
      <div className="sheet">
        <h2>Expected vs engine actual</h2>
        <table>
          <thead>
            <tr>
              <th>Area</th>
              <th>Expected</th>
              <th>Actual</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.area} className={r.pass ? "row-pass" : "row-fail"}>
                <td>{r.area}</td>
                <td>{r.expected}</td>
                <td>{r.actual}</td>
                <td>
                  <span className={`badge ${r.pass ? "ok" : "no"}`}>{r.pass ? "pass" : "fail"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2 style={{ marginTop: 28 }}>Assertions</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Expected</th>
              <th>Actual</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {results.map((t) => (
              <tr key={t.id} className={t.status === "fail" ? "row-fail" : "row-pass"}>
                <td className="mono">{t.id}</td>
                <td>{t.name}</td>
                <td>{t.expected}</td>
                <td>{t.actual}</td>
                <td>
                  <span className={`badge ${t.status === "pass" ? "ok" : "no"}`}>{t.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted" style={{ marginTop: 16, fontSize: 13 }}>
          Documents required on the live claim: {GOLDEN_CLAIM.documents.join(", ")}.
        </p>
      </div>
    </>
  );
}
