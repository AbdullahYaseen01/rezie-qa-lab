import Link from "next/link";
import { REQUIREMENTS } from "@/lib/requirements";
import { TEST_CASES } from "@/lib/test-cases";
import { KNOWN_DEFECTS } from "@/lib/defects";
import { PRODUCT } from "@/lib/product";
import { RunBar } from "@/components/run-bar";

export default function HomePage() {
  const crit = REQUIREMENTS.filter((r) => r.priority === "Critical").length;
  const open = KNOWN_DEFECTS.filter((d) => d.status === "open").length;
  return (
    <>
      <div className="kicker">Claims forensic laboratory</div>
      <h1>Requirement validation for the Rezie workspace.</h1>
      <p className="lede">
        This lab tests <strong>{PRODUCT.liveUrl.replace("https://", "")}</strong> against the
        QA Master Prompt: extract specs, run happy / edge / negative cases, keep the golden
        claim CLM-458799 honest, and stamp a release decision with evidence. Source of truth
        is the private repo {PRODUCT.repoUrl.replace("https://github.com/", "")}.
      </p>
      <div className="stats">
        <div className="stat">
          <div className="n">{REQUIREMENTS.length}</div>
          <div className="l">Requirements</div>
        </div>
        <div className="stat">
          <div className="n">{TEST_CASES.length}</div>
          <div className="l">Test cases</div>
        </div>
        <div className="stat fail">
          <div className="n">{open}</div>
          <div className="l">Open defects</div>
        </div>
        <div className="stat">
          <div className="n">{crit}</div>
          <div className="l">Critical reqs</div>
        </div>
      </div>
      <RunBar />
      <div className="cards" style={{ marginTop: 28 }}>
        <Link className="card" href="/rtm">
          <div className="meta">Phase 1</div>
          <h3>Traceability matrix</h3>
          <p>Every requirement mapped to acceptance criteria and test IDs.</p>
        </Link>
        <Link className="card" href="/golden">
          <div className="meta">Fixture</div>
          <h3>CLM-458799</h3>
          <p>Kitchen 120 + Hallway 48 + Living 224. Known answers. Any variance fails.</p>
        </Link>
        <Link className="card" href="/live">
          <div className="meta">Black-box</div>
          <h3>Live host probes</h3>
          <p>Auth redirects, login contract, credential leak, HSTS, ghost routes.</p>
        </Link>
        <Link className="card" href="/report">
          <div className="meta">Phase 5</div>
          <h3>QA report</h3>
          <p>Expected vs actual, defect register, retest criteria, release stamp.</p>
        </Link>
      </div>
    </>
  );
}
