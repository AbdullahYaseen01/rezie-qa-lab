import { PRODUCT, TARGET_ROUTES } from "./product";
import type { AssertionResult } from "./types";

type ProbeHit = {
  url: string;
  status: number;
  location: string | null;
  hsts: string | null;
  body: string;
};

async function probe(path: string, withBody = false): Promise<ProbeHit> {
  const url = `${PRODUCT.liveUrl}${path}`;
  const res = await fetch(url, {
    redirect: "manual",
    cache: "no-store",
    headers: { "User-Agent": "RezieQA-Lab/1.0" },
  });
  const location = res.headers.get("location");
  const hsts = res.headers.get("strict-transport-security");
  let body = "";
  if (withBody && res.status === 200) {
    body = await res.text();
  }
  return { url, status: res.status, location, hsts, body };
}

function result(
  id: string,
  name: string,
  ok: boolean,
  expected: string,
  actual: string,
  severity: AssertionResult["severity"],
  evidence?: string,
): AssertionResult {
  return {
    id,
    name,
    status: ok ? "pass" : "fail",
    expected,
    actual,
    severity,
    suite: "Live host",
    evidence,
  };
}

export async function runLiveProbes(): Promise<AssertionResult[]> {
  const out: AssertionResult[] = [];

  try {
    const root = await probe("/");
    const toLogin = root.status >= 300 && root.status < 400 && (root.location ?? "").includes("/login");
    out.push(
      result(
        "L-01",
        "Root redirects to /login",
        toLogin,
        "307/308 Location /login",
        `${root.status} ${root.location ?? ""}`,
        "Critical",
      ),
    );

    const login = await probe("/login", true);
    const loginOk =
      login.status === 200 &&
      /Welcome back/i.test(login.body) &&
      /Sign In/i.test(login.body) &&
      /for="email"|id="email"/i.test(login.body) &&
      /for="password"|id="password"/i.test(login.body) &&
      /alt="Rezie"/i.test(login.body);
    out.push(
      result(
        "L-02",
        "Login page contract",
        loginOk,
        "200 + Welcome back + Email/Password + Sign In + Rezie wordmark",
        `${login.status} body ${login.body.length} chars`,
        "Critical",
        login.body.slice(0, 400),
      ),
    );

    const calendly = /calendly.com\/sydneyroughan\/reziediscovery/.test(login.body);
    out.push(
      result(
        "L-03",
        "Book a call points at Calendly",
        calendly,
        PRODUCT.calendly,
        calendly ? "present" : "missing",
        "Medium",
      ),
    );

    const loginHasSignup =
      /href="\/signup"|href='\/signup'/.test(login.body) || /forgot-password/.test(login.body);
    out.push(
      result(
        "L-04",
        "Login offers signup or forgot-password",
        loginHasSignup,
        "Link to /signup or /forgot-password",
        loginHasSignup ? "present" : "only Book a call",
        "Medium",
      ),
    );

    const signup = await probe("/signup", true);
    out.push(
      result(
        "L-05",
        "Signup page loads",
        signup.status === 200 && /Register|Create account|company/i.test(signup.body),
        "200 with company registration copy",
        `${signup.status}`,
        "High",
      ),
    );

    const leaked =
      /ReziDemo2026/.test(signup.body) ||
      /demo@rezi\.local/.test(signup.body) ||
      /type="password"[^>]*value="[^"]+/.test(signup.body);
    out.push(
      result(
        "L-06",
        "No demo credentials in public signup HTML",
        !leaked,
        "No prefilled password or demo@rezi.local",
        leaked ? "credentials present in HTML" : "clean",
        "Critical",
        leaked ? "Signup first-paint HTML contains demo email and/or password value." : undefined,
      ),
    );

    const forgot = await probe("/forgot-password");
    out.push(
      result(
        "L-07",
        "Forgot-password route exists",
        forgot.status === 200 || (forgot.status >= 300 && (forgot.location ?? "").includes("forgot")),
        "200 (or redirect that stays on forgot-password)",
        `${forgot.status} ${forgot.location ?? ""}`,
        "Medium",
      ),
    );

    for (const path of TARGET_ROUTES.protected) {
      const hit = await probe(path);
      const redirected = hit.status >= 300 && hit.status < 400 && (hit.location ?? "").includes("/login");
      out.push(
        result(
          `L-APP-${path.replaceAll("/", "_")}`,
          `Unauthenticated ${path} redirects to login`,
          redirected,
          "307/308 → /login",
          `${hit.status} ${hit.location ?? ""}`,
          "Critical",
        ),
      );
    }

    for (const path of TARGET_ROUTES.ghost) {
      const hit = await probe(path);
      out.push(
        result(
          `L-GHOST-${path.replaceAll("/", "_")}`,
          `Ghost route ${path} is 404`,
          hit.status === 404,
          "404",
          String(hit.status),
          "Low",
        ),
      );
    }

    const hstsOk = Boolean(login.hsts && /max-age/i.test(login.hsts));
    out.push(
      result(
        "L-08",
        "HSTS enabled",
        hstsOk,
        "Strict-Transport-Security with max-age",
        login.hsts ?? "missing",
        "Medium",
      ),
    );

    const titleOk = /<title>Rezie<\/title>/.test(login.body);
    out.push(
      result(
        "L-09",
        "Document title is Rezie",
        titleOk,
        "<title>Rezie</title>",
        titleOk ? "Rezie" : "mismatch",
        "Low",
      ),
    );

    const descOk = /Insurance claim recovery for contractors/.test(login.body);
    out.push(
      result(
        "L-10",
        "Meta description matches product",
        descOk,
        "Insurance claim recovery for contractors",
        descOk ? "match" : "missing",
        "Low",
      ),
    );
  } catch (err) {
    out.push({
      id: "L-ERR",
      name: "Live host reachable",
      status: "fail",
      expected: "Successful fetch",
      actual: err instanceof Error ? err.message : "unknown error",
      severity: "Critical",
      suite: "Live host",
    });
  }

  return out;
}
