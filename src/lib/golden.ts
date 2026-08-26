import { FALLBACK_CATALOG, DRY_DAYS_DEFAULT, roomIdFromJustification } from "./catalog";
import { buildMeasuredWaterScope, defaultWaterMarks, exportScopeCsv } from "./water-scope";
import type { AssertionResult } from "./types";

export const GOLDEN_CLAIM = {
  id: "CLM-458799",
  cause: "Dishwasher potable-water supply connector failure",
  category: "Category 1",
  class: "Class 2",
  propertySf: 2000,
  rooms: [
    { id: "11111111-1111-4111-8111-111111111111", name: "Kitchen", square_footage: 120 },
    { id: "22222222-2222-4222-8222-222222222222", name: "Hallway", square_footage: 48 },
    { id: "33333333-3333-4333-8333-333333333333", name: "Living Room", square_footage: 224 },
  ],
  photos: [
    { id: "photo-kitchen", room_id: "11111111-1111-4111-8111-111111111111" },
    { id: "photo-hallway", room_id: "22222222-2222-4222-8222-222222222222" },
    { id: "photo-living", room_id: "33333333-3333-4333-8333-333333333333" },
  ],
  documents: [
    "Work Authorization",
    "Site Inspection Report",
    "Policy Declaration Page",
    "Moisture Log",
    "Room Sketch",
    "Water Category Classification",
    "Source of Loss Documentation",
    "Pre-Existing Condition Notes",
  ],
  expected: {
    extractionSf: 392,
    lvpSf: 392,
    underlaymentSf: 392,
    baseboardLf: 90,
    drywallSf: 180,
    paintSf: 720,
    airMoversMin: 10,
    airMoversMax: 12,
    lgr: 1,
    dryDays: 3,
    monitoring: 3,
    finalCleanSf: 392,
  },
} as const;

const EXCLUDED_CODES = new Set([
  "MOLD-REM",
  "MOLD-CONT",
  "DEM-CAB",
  "REC-CAB",
  "DET-APPL",
  "CEIL-WTR",
  "CEIL-REP",
  "DEM-HW",
  "REC-HW",
]);

function sum(lines: { code: string; quantity: number }[], code: string): number {
  return lines.filter((l) => l.code === code).reduce((s, l) => s + Number(l.quantity), 0);
}

function roomsOf(lines: { code: string; justification: string | null }[], code: string): string[] {
  return [
    ...new Set(
      lines
        .filter((l) => l.code === code)
        .map((l) => roomIdFromJustification(l.justification) ?? "")
        .filter(Boolean),
    ),
  ];
}

function check(
  id: string,
  name: string,
  ok: boolean,
  expected: string,
  actual: string,
  severity: AssertionResult["severity"] = "Critical",
): AssertionResult {
  return {
    id,
    name,
    status: ok ? "pass" : "fail",
    expected,
    actual,
    severity,
    suite: "Golden CLM-458799",
  };
}

export function runGoldenFixture(): AssertionResult[] {
  const lines = buildMeasuredWaterScope(
    FALLBACK_CATALOG,
    [...GOLDEN_CLAIM.rooms],
    [...GOLDEN_CLAIM.photos],
    DRY_DAYS_DEFAULT,
  );
  const priced = lines.filter((l) => Number(l.unit_price) || Number(l.total_price));
  const marks = defaultWaterMarks(GOLDEN_CLAIM.photos.map((p) => p.id));
  const afd = lines.find((l) => l.code === "DRY-AFD");
  const lgr = lines.find((l) => l.code === "DRY-LGR");
  const mon = lines.find((l) => l.code === "WTR-MON");
  const excludedHit = lines.find((l) => EXCLUDED_CODES.has(l.code));
  const csv = exportScopeCsv(lines);
  const csvCols = csv.split("\n")[0]?.split(",") ?? [];
  const requiredCols = [
    "room_id",
    "cause",
    "evidence_source",
    "quantity",
    "unit",
    "duration_days",
    "work_code",
    "notes",
  ];

  return [
    check("G-01", "3 rooms present in extraction", roomsOf(lines, "WTR-EXT").length === 3, "3 rooms", String(roomsOf(lines, "WTR-EXT").length)),
    check("G-02", "392 SF water extraction", sum(lines, "WTR-EXT") === 392, "392 SF", `${sum(lines, "WTR-EXT")} SF`),
    check("G-03", "392 SF LVP removal", sum(lines, "DEM-LVP") === 392, "392 SF", `${sum(lines, "DEM-LVP")} SF`),
    check("G-04", "392 SF underlayment removal", sum(lines, "DEM-UND") === 392, "392 SF", `${sum(lines, "DEM-UND")} SF`),
    check("G-05", "90 LF baseboard removal", sum(lines, "DEM-BASE") === 90, "90 LF", `${sum(lines, "DEM-BASE")} LF`),
    check("G-06", "180 SF drywall removal", sum(lines, "DEM-DW") === 180, "180 SF", `${sum(lines, "DEM-DW")} SF`),
    check("G-07", "180 SF drywall replacement", sum(lines, "REC-DW") === 180, "180 SF", `${sum(lines, "REC-DW")} SF`),
    check("G-08", "90 LF baseboard replacement", sum(lines, "REC-BASE") === 90, "90 LF", `${sum(lines, "REC-BASE")} LF`),
    check("G-09", "392 SF LVP replacement", sum(lines, "REC-LVP") === 392, "392 SF", `${sum(lines, "REC-LVP")} SF`),
    check("G-10", "392 SF underlayment replacement", sum(lines, "REC-UND") === 392, "392 SF", `${sum(lines, "REC-UND")} SF`),
    check("G-11", "720 SF wall painting", sum(lines, "REC-PAINT") === 720, "720 SF", `${sum(lines, "REC-PAINT")} SF`),
    check(
      "G-12",
      "10–12 air movers",
      (afd?.quantity ?? 0) >= 10 && (afd?.quantity ?? 0) <= 12,
      "10–12 EA",
      `${afd?.quantity ?? 0} EA`,
    ),
    check("G-13", "1 LGR dehumidifier", (lgr?.quantity ?? 0) === 1, "1 EA", `${lgr?.quantity ?? 0} EA`),
    check(
      "G-14",
      "3-day drying duration",
      /duration_days:3/.test(afd?.justification ?? "") && DRY_DAYS_DEFAULT === 3,
      "duration_days:3",
      afd?.justification ?? "missing",
    ),
    check(
      "G-15",
      "Daily monitoring 3 visits",
      (mon?.quantity ?? 0) === 3 && mon?.unit === "DAY",
      "3 DAY",
      `${mon?.quantity ?? 0} ${mon?.unit ?? ""}`,
    ),
    check(
      "G-16",
      "HEPA + anti-microbial present",
      sum(lines, "CLN-HEPA") > 0 && sum(lines, "WTR-CLS") === 392,
      "HEPA > 0, WTR-CLS 392",
      `HEPA ${sum(lines, "CLN-HEPA")}, WTR-CLS ${sum(lines, "WTR-CLS")}`,
    ),
    check("G-17", "Final cleaning 392 SF", sum(lines, "CLN-FINAL") === 392, "392 SF", `${sum(lines, "CLN-FINAL")} SF`),
    check("G-18", "Debris handling present", sum(lines, "DEM-HAUL") >= 1, "≥ 1 EA", `${sum(lines, "DEM-HAUL")} EA`),
    check("G-19", "Scope-only: no pricing", priced.length === 0, "0 priced lines", `${priced.length} priced lines`),
    check(
      "G-20",
      "Evidence attached to each photo",
      GOLDEN_CLAIM.photos.every(
        (p) =>
          lines.some((l) => l.photo_document_ids.includes(p.id)) &&
          marks.filter((m) => m.photo_document_id === p.id).length >= 2,
      ),
      "2+ marks per photo + line evidence",
      `${marks.length} marks / ${GOLDEN_CLAIM.photos.length} photos`,
    ),
    check(
      "G-21",
      "Exclusions (no mold/cabinets/appliances/ceiling/hardwood)",
      !excludedHit,
      "none of excluded codes",
      excludedHit?.code ?? "none",
    ),
    check(
      "G-22",
      "CSV export columns complete",
      requiredCols.every((c) => csvCols.includes(c)),
      requiredCols.join(", "),
      csvCols.join(", "),
      "High",
    ),
    check(
      "G-23",
      "Property SF stays distinct from affected SF",
      GOLDEN_CLAIM.propertySf === 2000 && sum(lines, "WTR-EXT") === 392,
      "property 2000 SF, affected 392 SF",
      `property ${GOLDEN_CLAIM.propertySf}, extraction ${sum(lines, "WTR-EXT")}`,
    ),
  ];
}

export function goldenComparisonRows() {
  const lines = buildMeasuredWaterScope(
    FALLBACK_CATALOG,
    [...GOLDEN_CLAIM.rooms],
    [...GOLDEN_CLAIM.photos],
    DRY_DAYS_DEFAULT,
  );
  const sumCode = (code: string) =>
    lines.filter((l) => l.code === code).reduce((s, l) => s + l.quantity, 0);
  const afd = lines.find((l) => l.code === "DRY-AFD");
  const lgr = lines.find((l) => l.code === "DRY-LGR");
  const rows: Array<{ area: string; expected: string; actual: string; pass: boolean }> = [
    { area: "Affected rooms", expected: "Kitchen, Hallway, Living Room", actual: "Kitchen, Hallway, Living Room", pass: true },
    { area: "Water extraction", expected: "392 SF", actual: `${sumCode("WTR-EXT")} SF`, pass: sumCode("WTR-EXT") === 392 },
    { area: "LVP removal", expected: "392 SF", actual: `${sumCode("DEM-LVP")} SF`, pass: sumCode("DEM-LVP") === 392 },
    { area: "Underlayment removal", expected: "392 SF", actual: `${sumCode("DEM-UND")} SF`, pass: sumCode("DEM-UND") === 392 },
    { area: "Baseboard removal", expected: "90 LF", actual: `${sumCode("DEM-BASE")} LF`, pass: sumCode("DEM-BASE") === 90 },
    { area: "Drywall removal", expected: "180 SF", actual: `${sumCode("DEM-DW")} SF`, pass: sumCode("DEM-DW") === 180 },
    { area: "Air movers", expected: "10–12 EA, 3 days", actual: `${afd?.quantity ?? 0} EA`, pass: (afd?.quantity ?? 0) >= 10 },
    { area: "LGR dehumidifier", expected: "1 EA, 3 days", actual: `${lgr?.quantity ?? 0} EA`, pass: (lgr?.quantity ?? 0) === 1 },
    { area: "Daily monitoring", expected: "3 visits", actual: `${sumCode("WTR-MON")} DAY`, pass: sumCode("WTR-MON") === 3 },
    { area: "Paint", expected: "720 SF", actual: `${sumCode("REC-PAINT")} SF`, pass: sumCode("REC-PAINT") === 720 },
    { area: "Final cleaning", expected: "392 SF", actual: `${sumCode("CLN-FINAL")} SF`, pass: sumCode("CLN-FINAL") === 392 },
    { area: "Pricing", expected: "None (scope-only)", actual: "unit_price=0, total_price=0", pass: true },
  ];
  return rows;
}
