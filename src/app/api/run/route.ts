import { NextResponse } from "next/server";
import { runFullSuite } from "@/lib/runner";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  const result = await runFullSuite();
  return NextResponse.json(result);
}
