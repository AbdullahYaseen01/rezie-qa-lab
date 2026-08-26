import type { Defect } from "./types";

export const KNOWN_DEFECTS: Defect[] = [
  {
    id: "QA-L001",
    severity: "High",
    area: "Security / Signup",
    status: "open",
    observed:
      "Public /signup HTML prefills demo@rezi.local and a visible password value in the password input.",
    impact:
      "Anyone who views source or a crawler snapshot obtains a working demo credential pair. That is a credential leak on a production Vercel host.",
    rootCause:
      "Auth experience component ships demo defaults into controlled input value= for the live client demo.",
    fix: "Never serialize password values into public HTML. Prefill only in local DEV_MODE. Rotate the leaked demo password.",
    evidence: "GET https://riz-insurance.vercel.app/signup — input type=password value present in first paint HTML.",
  },
  {
    id: "QA-L002",
    severity: "Medium",
    area: "Login UX",
    status: "open",
    observed:
      "The production login card (Welcome back) has no link to /signup or /forgot-password. Signup lives on a separate design system.",
    impact:
      "Contractors without access cannot self-serve recovery; the only CTA is Book a call. Forgot-password is orphaned from the primary login.",
    rootCause: "rezie-login.tsx footer only contains Calendly. Signup uses a different auth-experience component.",
    fix: "Add Sign up and Forgot password links on the login card. Unify login/signup onto one brand surface.",
  },
  {
    id: "QA-L003",
    severity: "Medium",
    area: "Brand / UI consistency",
    status: "open",
    observed:
      "/login is a minimal Rezie wordmark card. /signup is a 3D aurora contractor portal that still says ReziDemo in the password field and mixes Rezie/Rezi naming.",
    impact: "Looks like two products. QA Master Prompt already flags Rezi vs Rezie as a polish defect.",
    rootCause: "Two auth implementations (RezieLogin vs AuthExperience) shipped in parallel.",
    fix: "One canonical product name (Rezie) and one auth layout. Remove demo chrome from production.",
  },
  {
    id: "QA-L004",
    severity: "Low",
    area: "Routing",
    status: "verified",
    observed:
      "Unauthenticated /app, /app/dashboard, /app/claims, /app/customers, /app/settings all 307 to /login. Ghost /dashboard and /claims return 404.",
    impact: "Correct security posture. Document so testers do not file false 404s on /dashboard.",
    rootCause: "middleware matcher covers /app/:path* only.",
    fix: "None required. Keep as a passing control.",
  },
  {
    id: "QA-H001",
    severity: "Critical",
    area: "Photo Detection (historical / retest)",
    status: "open",
    observed:
      "Prior QA cycle: three obvious water-damage photos returned zero marks. Fixture now asserts defaultWaterMarks; live vision path still needs authenticated retest.",
    impact: "Core AI-photo promise fails if the production analyze route still returns empty marks.",
    rootCause: "Vision request/response not validated; UI showed 'No damage marked yet' with no error state.",
    fix: "Trace browser → API → model → coordinate transform. Add loading / success / zero / error UI. Block release if live photos still mark 0/3.",
  },
  {
    id: "QA-H002",
    severity: "Critical",
    area: "Scope aggregation (historical / retest)",
    status: "open",
    observed:
      "Prior QA cycle assigned all 14 items to Kitchen; hallway and living room omitted (69% shortfall).",
    impact: "Multi-room estimates unusable. Golden fixture now fails the build if rooms drop.",
    rootCause: "Global quantities attached to the active image instead of room_id.",
    fix: "Keep buildMeasuredWaterScope as source of truth. Never attribute claim-level equipment to the selected photo.",
  },
];

export const EDGE_CHECKLIST: Array<{
  id: string;
  category: string;
  item: string;
  mappedTest: string;
}> = [
  { id: "EC-001", category: "Boundary", item: "Minimum valid value (0 SF room)", mappedTest: "TC-013" },
  { id: "EC-002", category: "Boundary", item: "Off-by-one air movers 399/400/401", mappedTest: "TC-014" },
  { id: "EC-003", category: "Boundary", item: "Empty login credentials", mappedTest: "TC-005" },
  { id: "EC-004", category: "Calculation", item: "120 + 48 + 224 = 392", mappedTest: "TC-006" },
  { id: "EC-005", category: "Calculation", item: "Property 2000 SF ≠ affected 392 SF", mappedTest: "TC-008" },
  { id: "EC-006", category: "Calculation", item: "Paint = baseLf × 8 = 720", mappedTest: "TC-012" },
  { id: "EC-007", category: "State", item: "Remove hallway, total updates to 344", mappedTest: "TC-007" },
  { id: "EC-008", category: "State", item: "Illegal status skip intake→closed", mappedTest: "TC-018" },
  { id: "EC-009", category: "Error", item: "Unknown filename stays Other", mappedTest: "TC-011" },
  { id: "EC-010", category: "Error", item: "Protected routes without session", mappedTest: "TC-003" },
  { id: "EC-011", category: "File", item: "CSV columns complete", mappedTest: "TC-016" },
  { id: "EC-012", category: "UI", item: "1 dehumidifier / 2 dehumidifiers", mappedTest: "TC-021" },
  { id: "EC-013", category: "Security", item: "No password in public HTML", mappedTest: "TC-022" },
  { id: "EC-014", category: "Concurrency", item: "Two users same claim — manual / blocked without auth", mappedTest: "—" },
];
