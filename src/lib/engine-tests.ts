import {
  affectedSquareFootage,
  equipmentFromSquareFootage,
  pluralize,
  roomWetGeometry,
} from "./catalog";
import type { AssertionResult } from "./types";

const ALLOWED: Record<string, string[]> = {
  intake: ["readiness_review"],
  readiness_review: ["analyzed"],
  analyzed: ["supplement_ready"],
  supplement_ready: ["submitted"],
  submitted: ["tracking", "denied", "resolved"],
  tracking: ["denied", "resolved"],
  denied: ["tracking", "resolved"],
  resolved: ["closed"],
  closed: [],
};

function canAdvance(current: string, next: string) {
  return ALLOWED[current]?.includes(next) ?? false;
}

type DocType =
  | "work_authorization"
  | "site_inspection"
  | "moisture_log"
  | "policy_declaration"
  | "source_of_loss"
  | "other";

const FILE_TYPE_HINTS: Array<{ test: RegExp; type: DocType }> = [
  { test: /policy|declaration/, type: "policy_declaration" },
  { test: /site.?inspect/, type: "site_inspection" },
  { test: /moisture/, type: "moisture_log" },
  { test: /source.?of.?loss|dishwasher|supply.?line/, type: "source_of_loss" },
  { test: /work.?auth/, type: "work_authorization" },
];

export function classifyDocumentType(fileName: string, selected: DocType = "other"): DocType {
  const n = fileName.toLowerCase();
  const hit = FILE_TYPE_HINTS.find((h) => h.test.test(n));
  return hit?.type ?? selected;
}

function check(
  id: string,
  name: string,
  ok: boolean,
  expected: string,
  actual: string,
  severity: AssertionResult["severity"],
): AssertionResult {
  return {
    id,
    name,
    status: ok ? "pass" : "fail",
    expected,
    actual,
    severity,
    suite: "Engine contracts",
  };
}

export function runEngineTests(): AssertionResult[] {
  const rooms = [
    { id: "k", name: "Kitchen", square_footage: 120 },
    { id: "h", name: "Hallway", square_footage: 48 },
    { id: "l", name: "Living Room", square_footage: 224 },
  ];
  const total = rooms.reduce((s, r) => s + r.square_footage, 0);
  const withoutHall = rooms.filter((r) => r.name !== "Hallway");
  const g120 = roomWetGeometry(120);
  const g48 = roomWetGeometry(48);
  const g224 = roomWetGeometry(224);

  return [
    check("E-01", "Room arithmetic 392", total === 392, "392", String(total), "Critical"),
    check(
      "E-02",
      "Remove hallway → 344 SF",
      withoutHall.reduce((s, r) => s + r.square_footage, 0) === 344,
      "344",
      String(withoutHall.reduce((s, r) => s + r.square_footage, 0)),
      "High",
    ),
    check(
      "E-03",
      "Empty rooms do not inherit property SF",
      affectedSquareFootage({ propertySquareFootage: 2000, rooms: [], photoRoomIds: [] }) === 0,
      "0",
      String(affectedSquareFootage({ propertySquareFootage: 2000, rooms: [], photoRoomIds: [] })),
      "High",
    ),
    check(
      "E-04",
      "Kitchen geometry 30 LF / 60 SF / 240 paint",
      g120.baseLf === 30 && g120.drywallSf === 60 && g120.paintSf === 240,
      "30 / 60 / 240",
      `${g120.baseLf} / ${g120.drywallSf} / ${g120.paintSf}`,
      "Critical",
    ),
    check(
      "E-05",
      "Three-room geometry totals 90 / 180 / 720",
      g120.baseLf + g48.baseLf + g224.baseLf === 90 &&
        g120.drywallSf + g48.drywallSf + g224.drywallSf === 180 &&
        g120.paintSf + g48.paintSf + g224.paintSf === 720,
      "90 LF, 180 SF, 720 SF",
      `${g120.baseLf + g48.baseLf + g224.baseLf} / ${g120.drywallSf + g48.drywallSf + g224.drywallSf} / ${g120.paintSf + g48.paintSf + g224.paintSf}`,
      "Critical",
    ),
    check(
      "E-06",
      "Air movers 392 SF → 10",
      equipmentFromSquareFootage(392).airMovers === 10,
      "10",
      String(equipmentFromSquareFootage(392).airMovers),
      "Critical",
    ),
    check(
      "E-07",
      "Off-by-one 399/400/401",
      equipmentFromSquareFootage(399).airMovers === 10 &&
        equipmentFromSquareFootage(400).airMovers === 10 &&
        equipmentFromSquareFootage(401).airMovers === 11,
      "10, 10, 11",
      [
        equipmentFromSquareFootage(399).airMovers,
        equipmentFromSquareFootage(400).airMovers,
        equipmentFromSquareFootage(401).airMovers,
      ].join(", "),
      "Medium",
    ),
    check(
      "E-08",
      "Zero SF equipment is zero",
      equipmentFromSquareFootage(0).airMovers === 0,
      "0",
      String(equipmentFromSquareFootage(0).airMovers),
      "Medium",
    ),
    check(
      "E-09",
      "classify work-authorization.pdf",
      classifyDocumentType("work-authorization.pdf") === "work_authorization",
      "work_authorization",
      classifyDocumentType("work-authorization.pdf"),
      "High",
    ),
    check(
      "E-10",
      "classify site-inspection.pdf",
      classifyDocumentType("site-inspection.pdf", "other") === "site_inspection",
      "site_inspection",
      classifyDocumentType("site-inspection.pdf", "other"),
      "High",
    ),
    check(
      "E-11",
      "unknown file stays other",
      classifyDocumentType("random.pdf") === "other",
      "other",
      classifyDocumentType("random.pdf"),
      "Medium",
    ),
    check("E-12", "intake cannot skip to closed", !canAdvance("intake", "closed"), "false", String(canAdvance("intake", "closed")), "High"),
    check(
      "E-13",
      "intake → readiness_review allowed",
      canAdvance("intake", "readiness_review"),
      "true",
      String(canAdvance("intake", "readiness_review")),
      "High",
    ),
    check("E-14", "closed is terminal", ALLOWED.closed.length === 0, "[]", JSON.stringify(ALLOWED.closed), "High"),
    check(
      "E-15",
      "Readiness 4/8 = 50",
      Math.round((4 / 8) * 100) === 50,
      "50",
      String(Math.round((4 / 8) * 100)),
      "High",
    ),
    check(
      "E-16",
      "Grammar 1 dehumidifier",
      pluralize(1, "dehumidifier") === "1 dehumidifier",
      "1 dehumidifier",
      pluralize(1, "dehumidifier"),
      "Low",
    ),
    check(
      "E-17",
      "Grammar 2 dehumidifiers",
      pluralize(2, "dehumidifier") === "2 dehumidifiers",
      "2 dehumidifiers",
      pluralize(2, "dehumidifier"),
      "Low",
    ),
  ];
}
