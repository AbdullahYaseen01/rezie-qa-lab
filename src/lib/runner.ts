import { PRODUCT } from "./product";
import { runGoldenFixture } from "./golden";
import { runEngineTests } from "./engine-tests";
import { runLiveProbes } from "./probes";
import type { AssertionResult, RunResult, SuiteResult } from "./types";

function pack(name: string, tests: AssertionResult[]): SuiteResult {
  return {
    name,
    passed: tests.filter((t) => t.status === "pass").length,
    failed: tests.filter((t) => t.status === "fail").length,
    warned: tests.filter((t) => t.status === "warn").length,
    tests,
  };
}

function recommendation(fail: AssertionResult[]): string {
  const crit = fail.filter((t) => t.severity === "Critical");
  if (crit.length) {
    return `Do not release until ${crit.map((t) => t.id).join(", ")} are corrected.`;
  }
  const high = fail.filter((t) => t.severity === "High");
  if (high.length) {
    return `Escalate. High-severity failures: ${high.map((t) => t.id).join(", ")}.`;
  }
  if (fail.length) {
    return "Conditional release. Fix medium/low findings before the next version.";
  }
  return "Approved for release against this fixture and public-surface probe set. Authenticated claim flows still require a logged-in retest.";
}

export async function runFullSuite(): Promise<RunResult> {
  const started = Date.now();
  const startedAt = new Date(started).toISOString();

  const golden = pack("Golden CLM-458799", runGoldenFixture());
  const engine = pack("Engine contracts", runEngineTests());
  const live = pack("Live host", await runLiveProbes());
  const suites = [golden, engine, live];
  const all = suites.flatMap((s) => s.tests);
  const fail = all.filter((t) => t.status === "fail");

  const finished = Date.now();
  return {
    target: PRODUCT.liveUrl,
    startedAt,
    finishedAt: new Date(finished).toISOString(),
    durationMs: finished - started,
    overall: fail.length ? "FAIL" : "PASS",
    suites,
    counts: {
      pass: all.filter((t) => t.status === "pass").length,
      fail: fail.length,
      warn: all.filter((t) => t.status === "warn").length,
      skip: all.filter((t) => t.status === "skip").length,
      critical: fail.filter((t) => t.severity === "Critical").length,
      high: fail.filter((t) => t.severity === "High").length,
      medium: fail.filter((t) => t.severity === "Medium").length,
      low: fail.filter((t) => t.severity === "Low").length,
    },
    recommendation: recommendation(fail),
  };
}
