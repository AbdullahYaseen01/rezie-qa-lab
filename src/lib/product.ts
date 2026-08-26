export const PRODUCT = {
  name: "Rezie",
  legalName: "Project Rezi",
  tagline: "Insurance claim recovery for contractors",
  liveUrl: "https://riz-insurance.vercel.app",
  repoUrl: "https://github.com/AbdullahYaseen01/Riz-Project",
  sourceBranch: "master",
  calendly: "https://calendly.com/sydneyroughan/reziediscovery",
  goldenClaim: "CLM-458799",
  version: "0.1.0",
} as const;

export const TARGET_ROUTES = {
  public: ["/login", "/signup", "/forgot-password"],
  protected: [
    "/app",
    "/app/dashboard",
    "/app/claims",
    "/app/claims/new",
    "/app/customers",
    "/app/settings",
  ],
  ghost: ["/dashboard", "/claims", "/estimator", "/workspace", "/register"],
} as const;

export const CLAIM_TABS = [
  "Overview",
  "Estimator",
  "Readiness",
  "Approval",
  "Completion",
  "Supplement",
  "Recovery",
] as const;

export const CLAIM_LIFECYCLE = [
  "intake",
  "readiness_review",
  "analyzed",
  "supplement_ready",
  "submitted",
  "tracking",
  "denied",
  "resolved",
  "closed",
] as const;
