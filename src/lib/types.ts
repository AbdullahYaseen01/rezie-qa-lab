export type Severity = "Critical" | "High" | "Medium" | "Low";
export type Priority = "Critical" | "High" | "Medium" | "Low";
export type TestKind =
  | "happy"
  | "edge"
  | "negative"
  | "regression"
  | "integration"
  | "ui"
  | "live"
  | "golden";
export type TestStatus = "pass" | "fail" | "warn" | "skip" | "blocked";

export type Requirement = {
  id: string;
  title: string;
  description: string;
  acceptance: string[];
  priority: Priority;
  area: string;
};

export type TestCase = {
  id: string;
  reqId: string;
  title: string;
  kind: TestKind;
  severity: Severity;
  preconditions: string[];
  steps: string[];
  expected: string[];
  automated: boolean;
};

export type Defect = {
  id: string;
  severity: Severity;
  area: string;
  observed: string;
  impact: string;
  rootCause: string;
  fix: string;
  status: "open" | "verified" | "fixed";
  evidence?: string;
};

export type AssertionResult = {
  id: string;
  name: string;
  status: TestStatus;
  expected: string;
  actual: string;
  severity: Severity;
  suite: string;
  evidence?: string;
};

export type SuiteResult = {
  name: string;
  passed: number;
  failed: number;
  warned: number;
  tests: AssertionResult[];
};

export type RunResult = {
  target: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  overall: "PASS" | "FAIL";
  suites: SuiteResult[];
  counts: {
    pass: number;
    fail: number;
    warn: number;
    skip: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  recommendation: string;
};
