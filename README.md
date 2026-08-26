# Rezie QA Laboratory

Requirements-first QA software for **[Rezie](https://riz-insurance.vercel.app/)** — insurance claim recovery for restoration contractors.

Product source: [AbdullahYaseen01/Riz-Project](https://github.com/AbdullahYaseen01/Riz-Project)

## What this lab does

1. Parses the product contract into a **requirements traceability matrix**
2. Holds **25 test cases** (happy, edge, negative, live, golden)
3. Executes the **CLM-458799 golden fixture** (Kitchen 120 + Hallway 48 + Living 224 = 392 SF)
4. **Probes the live Vercel host** (auth redirects, login contract, credential leak, HSTS)
5. Maintains a **defect register** with severity, impact, and remediation
6. Prints a **QA report** with release recommendation

This is not vibe QA. Quantities have known answers. A 69% kitchen-only shortfall is Critical.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 and click **Run full suite**.

## Deploy

Vercel project, framework Next.js, build `npm run build`.

## Severity

| Level | Release |
|-------|---------|
| Critical | Do not release |
| High | Escalate; block if several |
| Medium | Fix if time permits |
| Low | Next version |
