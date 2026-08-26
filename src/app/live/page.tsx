import { RunBar } from "@/components/run-bar";

export default function LivePage() {
  return (
    <>
      <div className="kicker">Black-box · riz-insurance.vercel.app</div>
      <h1>Live host probes.</h1>
      <p className="lede">
        Public surface only. The lab does not attempt to brute-force login. Protected /app
        routes must redirect. Signup HTML is scanned for leaked demo credentials. Ghost paths
        under the old /dashboard naming must 404.
      </p>
      <RunBar />
    </>
  );
}
