import Link from "next/link";
import { notFound } from "next/navigation";
import { TEST_CASES } from "@/lib/test-cases";
import { REQUIREMENTS } from "@/lib/requirements";

export function generateStaticParams() {
  return TEST_CASES.map((t) => ({ id: t.id }));
}

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tc = TEST_CASES.find((t) => t.id === id);
  if (!tc) notFound();
  const req = REQUIREMENTS.find((r) => r.id === tc.reqId);
  return (
    <>
      <div className="kicker">
        <Link href="/cases">Test cases</Link> · {tc.kind}
      </div>
      <h1>
        {tc.id} {tc.title}
      </h1>
      <p className="lede">
        Requirement {tc.reqId} — {req?.title}. Severity {tc.severity}.{" "}
        {tc.automated ? "Automated in /api/run." : "Manual: requires an authenticated contractor session."}
      </p>
      <div className="grid-2">
        <div className="sheet">
          <h2>Preconditions</h2>
          <ul className="steps">
            {tc.preconditions.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <h2>Steps</h2>
          <ol className="steps">
            {tc.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <h2>Expected</h2>
          <ul className="steps">
            {tc.expected.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="sheet">
          <h2>Pass / Fail</h2>
          <p>Record actuals in the live run or in the printed report. Do not pass on “looks good.”</p>
          <p className="mono" style={{ fontSize: 12 }}>
            [ ] PASS
            <br />
            [ ] FAIL
          </p>
          {req && (
            <>
              <h2>Acceptance</h2>
              <ul className="steps">
                {req.acceptance.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </>
  );
}
