"use client";

import { useState } from "react";
import type { RunResult } from "@/lib/types";

export function RunBar() {
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState<RunResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/run", { cache: "no-store" });
      if (!res.ok) throw new Error(`Runner HTTP ${res.status}`);
      const data = (await res.json()) as RunResult;
      setRun(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Runner failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="toolbar">
        <button className="btn primary" onClick={go} disabled={busy}>
          {busy ? "Running suite…" : "Run full suite"}
        </button>
        {run && (
          <span className="mono" style={{ color: run.overall === "PASS" ? "var(--pass-ink)" : "#f3b4ae" }}>
            {run.overall} · {run.counts.pass} pass / {run.counts.fail} fail · {run.durationMs} ms
          </span>
        )}
        {error && <span className="mono" style={{ color: "#f3b4ae" }}>{error}</span>}
      </div>
      {run && <RunResultView run={run} />}
    </>
  );
}

export function RunResultView({ run }: { run: RunResult }) {
  return (
    <div>
      <div style={{ margin: "8px 0 22px" }}>
        <span className={`stamp ${run.overall === "PASS" ? "pass" : "fail"}`}>{run.overall}</span>
      </div>
      <div className="stats">
        <div className="stat pass">
          <div className="n">{run.counts.pass}</div>
          <div className="l">Passed</div>
        </div>
        <div className={`stat ${run.counts.fail ? "fail" : ""}`}>
          <div className="n">{run.counts.fail}</div>
          <div className="l">Failed</div>
        </div>
        <div className="stat">
          <div className="n">{run.counts.critical}</div>
          <div className="l">Critical fails</div>
        </div>
        <div className="stat">
          <div className="n">{run.durationMs}</div>
          <div className="l">Duration ms</div>
        </div>
      </div>
      <div className="sheet">
        <h2>Release recommendation</h2>
        <p>{run.recommendation}</p>
        <p className="mono" style={{ fontSize: 12 }}>
          Target {run.target} · {run.startedAt}
        </p>
        {run.suites.map((s) => (
          <div key={s.name} style={{ marginTop: 22 }}>
            <h2>
              {s.name}{" "}
              <span className="muted" style={{ fontSize: 13 }}>
                {s.passed} / {s.tests.length}
              </span>
            </h2>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Assertion</th>
                  <th>Expected</th>
                  <th>Actual</th>
                  <th>Sev</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {s.tests.map((t) => (
                  <tr key={t.id} className={t.status === "fail" ? "row-fail" : "row-pass"}>
                    <td className="mono">{t.id}</td>
                    <td>{t.name}</td>
                    <td>{t.expected}</td>
                    <td>{t.actual}</td>
                    <td>
                      <span className={`badge ${sevClass(t.severity)}`}>{t.severity}</span>
                    </td>
                    <td>
                      <span className={`badge ${t.status === "pass" ? "ok" : "no"}`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}

function sevClass(s: string) {
  if (s === "Critical") return "crit";
  if (s === "High") return "high";
  if (s === "Medium") return "med";
  return "low";
}
