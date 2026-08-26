"use client";

import { usePathname } from "next/navigation";
import { Shell } from "./shell";

export function AppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <Shell pathname={pathname}>{children}</Shell>;
}
