import type { Requirement } from "./types";

export const REQUIREMENTS: Requirement[] = [
  {
    id: "REQ-001",
    title: "Authenticated claims workspace",
    area: "Auth",
    priority: "Critical",
    description:
      "Unauthenticated visitors must be sent to login. Signed-in contractors land in /app/dashboard. Public auth pages are login, signup, and forgot-password.",
    acceptance: [
      "GET / redirects to /login",
      "GET /app/* without session redirects to /login",
      "Login form has labeled Email and Password fields and a Sign In button",
      "Signup registers one account per restoration company",
      "Forgot-password page is reachable",
    ],
  },
  {
    id: "REQ-002",
    title: "Multi-room property model",
    area: "Estimator",
    priority: "Critical",
    description:
      "The system shall accept a property with multiple affected rooms and persist room identity independently of the currently selected photo.",
    acceptance: [
      "Property size stays distinct from affected area (2000 SF vs 392 SF)",
      "Rooms can be added and removed without losing other room data",
      "Total affected area equals the sum of room floor SF",
      "Each room has a stable room_id used in scope provenance",
    ],
  },
  {
    id: "REQ-003",
    title: "Photo damage detection",
    area: "Vision",
    priority: "Critical",
    description:
      "Uploaded water-damage photographs must produce visible marks for standing water and lower-wall stain, or a clear zero/error state.",
    acceptance: [
      "Each obvious damage photo produces at least two marks",
      "Marks are attributed to the photo's room, not the active image globally",
      "UI states exist: loading, success with count, zero-result, error with retry",
    ],
  },
  {
    id: "REQ-004",
    title: "Document ingestion and classification",
    area: "Documents",
    priority: "High",
    description:
      "Every uploaded file is parsed regardless of the 'Other' label. Filename classification must recover required types.",
    acceptance: [
      "classifyDocumentType maps work auth, inspection, moisture log, source of loss",
      "Files labeled Other are not dropped from estimator context",
      "Readiness score is present-count / 8 required types",
    ],
  },
  {
    id: "REQ-005",
    title: "Measured water scope generation",
    area: "Estimator",
    priority: "Critical",
    description:
      "From verified room measurements, generate a complete Class-2 water-loss scope across all affected rooms.",
    acceptance: [
      "Extraction, LVP, underlayment = 392 SF",
      "Baseboard = 90 LF, drywall = 180 SF, paint = 720 SF",
      "Air movers 10–12, 1 LGR, 3 dry days, 3 monitoring visits",
      "Debris haul-off and final cleaning present",
    ],
  },
  {
    id: "REQ-006",
    title: "Scope-only pricing contract",
    area: "Estimator",
    priority: "High",
    description:
      "When the estimator is in scope-only mode, no unit prices, row totals, or estimate totals may appear in UI or CSV.",
    acceptance: [
      "unit_price and total_price are 0/null for every generated line",
      "CSV export contains no priced totals",
    ],
  },
  {
    id: "REQ-007",
    title: "CSV export completeness",
    area: "Export",
    priority: "High",
    description:
      "Scope export must be reimportable and auditable with provenance fields.",
    acceptance: [
      "Columns: room_id, cause, evidence_source, quantity, unit, duration_days, work_code, notes",
      "Exported quantities match UI display",
    ],
  },
  {
    id: "REQ-008",
    title: "Claim lifecycle and approve-gate",
    area: "Workflow",
    priority: "High",
    description:
      "Claims advance through a fixed status graph. The app never sends documents; contractors approve, edit, or decline then download.",
    acceptance: [
      "intake → readiness_review → analyzed → supplement_ready → submitted → tracking → resolved → closed",
      "denied can return to tracking",
      "closed has no further transitions",
      "Every generated document passes approve / edit / decline",
    ],
  },
  {
    id: "REQ-009",
    title: "Readiness scoring",
    area: "Readiness",
    priority: "High",
    description:
      "Eight required document types drive a 0–100 readiness score used to unlock later workspace tabs conceptually.",
    acceptance: [
      "Score = round(present / 8 * 100)",
      "Missing items can draft a document request",
      "Workspace tabs: Overview, Estimator, Readiness, Approval, Completion, Supplement, Recovery",
    ],
  },
  {
    id: "REQ-010",
    title: "Contractor navigation surface",
    area: "UI",
    priority: "Medium",
    description:
      "Signed-in contractors can reach Dashboard, Claims, Customers, and Settings from the sidebar.",
    acceptance: [
      "Protected routes exist under /app/*",
      "Ghost routes /dashboard and /claims return 404 (workspace lives under /app)",
      "Brand wordmark is Rezie on the login screen",
    ],
  },
  {
    id: "REQ-011",
    title: "Error handling and empty states",
    area: "UX",
    priority: "Medium",
    description:
      "Invalid input, missing fields, and third-party failures must not crash or emit Error: null.",
    acceptance: [
      "Empty login shows an actionable message",
      "Invalid credentials show the auth error, not a blank screen",
      "Singular/plural grammar for equipment counts",
    ],
  },
  {
    id: "REQ-012",
    title: "Security of public auth pages",
    area: "Security",
    priority: "Critical",
    description:
      "Public pages must not leak demo credentials, must set HSTS, and must not expose /app without a session.",
    acceptance: [
      "No plaintext passwords in public HTML",
      "Strict-Transport-Security present on live host",
      "Protected app routes redirect unauthenticated users",
    ],
  },
];
