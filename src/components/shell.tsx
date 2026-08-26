import Link from "next/link";

const LINKS = [
  { href: "/", label: "Command" },
  { href: "/rtm", label: "Traceability" },
  { href: "/cases", label: "Test cases" },
  { href: "/golden", label: "Golden claim" },
  { href: "/live", label: "Live probes" },
  { href: "/defects", label: "Defect register" },
  { href: "/checklist", label: "Edge checklist" },
  { href: "/report", label: "QA report" },
];

export function Shell({
  pathname,
  children,
}: {
  pathname: string;
  children: React.ReactNode;
}) {
  return (
    <div className="shell">
      <aside className="rail">
        <div className="mark">
          Rezie <span>QA</span>
        </div>
        <div className="docket">Docket QA-2026-0826 · Lab</div>
        <nav className="nav">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={pathname === l.href ? "active" : ""}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="rail-foot">
          Target host
          <br />
          <a href="https://riz-insurance.vercel.app" target="_blank" rel="noreferrer">
            riz-insurance.vercel.app
          </a>
          <br />
          Source{" "}
          <a href="https://github.com/AbdullahYaseen01/Riz-Project" target="_blank" rel="noreferrer">
            Riz-Project
          </a>
        </div>
      </aside>
      <div className="main">{children}</div>
    </div>
  );
}
