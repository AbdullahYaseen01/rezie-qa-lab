/** Port of Rezie estimator geometry used by the golden fixture. */

export type CatalogItem = {
  code: string;
  description: string;
  category: string;
  unit: string;
  unit_price: number;
};

export type ClaimRoom = {
  id: string;
  name: string;
  square_footage: number;
};

export const DRY_DAYS_DEFAULT = 3;

export const WORK_TYPE_ORDER = [
  "water_mitigation",
  "protection",
  "demolition",
  "drying",
  "cleaning",
  "mold",
  "fire",
  "plumbing",
  "roof",
  "exterior",
  "windows",
  "rebuild",
  "labor",
  "documentation",
  "general",
] as const;

function item(
  code: string,
  description: string,
  category: string,
  unit: string,
  unit_price: number,
): CatalogItem {
  return { code, description, category, unit, unit_price };
}

export const FALLBACK_CATALOG: CatalogItem[] = [
  item("WTR-EXT", "Extract standing water from hard floor - per SF", "water_mitigation", "SF", 1.85),
  item("WTR-CLS", "Apply anti-microbial / disinfectant - per SF", "water_mitigation", "SF", 0.55),
  item("WTR-MON", "Moisture mapping and daily monitoring", "water_mitigation", "DAY", 95),
  item("DRY-AFD", "Air mover (axial / centrifugal) - unit count", "drying", "EA", 38),
  item("DRY-LGR", "LGR dehumidifier - unit count", "drying", "EA", 95),
  item("DRY-SETUP", "Place and set up drying equipment", "drying", "EA", 125),
  item("DRY-DOWN", "Take down and remove drying equipment", "drying", "EA", 95),
  item("DEM-DW", "Tear out wet or damaged drywall - per SF", "demolition", "SF", 2.65),
  item("DEM-BASE", "Tear out baseboard - per LF", "demolition", "LF", 1.95),
  item("DEM-LVP", "Remove LVP flooring - per SF", "demolition", "SF", 2.35),
  item("DEM-UND", "Remove flooring underlayment - per SF", "demolition", "SF", 0.85),
  item("DEM-HAUL", "Debris haul-off - per load", "demolition", "EA", 275),
  item("DEM-HW", "Tear out hardwood flooring - per SF", "demolition", "SF", 3.85),
  item("DEM-CAB", "Remove damaged cabinet / vanity - per LF", "demolition", "LF", 18.5),
  item("CLN-FLOOR", "Clean and mop hard floors after extraction - per SF", "cleaning", "SF", 0.65),
  item("CLN-FINAL", "Final construction cleaning - per SF", "cleaning", "SF", 0.85),
  item("CLN-HEPA", "HEPA vacuum exposed floors and walls - per SF", "cleaning", "SF", 1.25),
  item("REC-DW", "Hang, tape, and finish drywall - per SF", "rebuild", "SF", 4.85),
  item("REC-TEX", "Texture drywall to match - per SF", "rebuild", "SF", 1.35),
  item("REC-PRIME", "Prime repaired drywall - per SF", "rebuild", "SF", 0.85),
  item("REC-PAINT", "Paint walls / ceiling - per SF", "rebuild", "SF", 1.65),
  item("REC-BASE", "Install baseboard - per LF", "rebuild", "LF", 4.25),
  item("REC-LVP", "Install LVP flooring - per SF", "rebuild", "SF", 6.45),
  item("REC-UND", "Install flooring underlayment - per SF", "rebuild", "SF", 1.15),
  item("REC-HW", "Install hardwood flooring - per SF", "rebuild", "SF", 14.75),
  item("REC-CAB", "Install cabinet / vanity - per LF", "rebuild", "LF", 85),
  item("MOLD-REM", "Remove mold-contaminated material - per SF", "mold", "SF", 8.5),
  item("MOLD-CONT", "Mold containment / negative air setup", "mold", "EA", 225),
  item("CEIL-WTR", "Ceiling water stain treatment / seal - per SF", "rebuild", "SF", 2.15),
  item("CEIL-REP", "Repair/replace damaged ceiling drywall - per SF", "rebuild", "SF", 5.45),
  item("DET-APPL", "Detach and reset appliance - per EA", "general", "EA", 95),
];

export function equipmentFromSquareFootage(sf: number): {
  airMovers: number;
  dehumidifiers: number;
} {
  if (!Number.isFinite(sf) || sf <= 0) return { airMovers: 0, dehumidifiers: 0 };
  return {
    airMovers: Math.max(1, Math.ceil(sf / 40)),
    dehumidifiers: Math.max(1, Math.ceil(sf / 500)),
  };
}

export function roomWetGeometry(floorSf: number): {
  floorSf: number;
  baseLf: number;
  drywallSf: number;
  paintSf: number;
} {
  const sf = Number.isFinite(floorSf) && floorSf > 0 ? floorSf : 0;
  const baseLf = Math.max(0, Math.round(4 * Math.sqrt(sf) * 0.68));
  return {
    floorSf: Math.round(sf),
    baseLf,
    drywallSf: baseLf * 2,
    paintSf: baseLf * 8,
  };
}

export function affectedSquareFootage(params: {
  propertySquareFootage: number | null;
  rooms: ClaimRoom[];
  photoRoomIds: Array<string | null | undefined>;
}): number {
  const linked = new Set(params.photoRoomIds.filter((id): id is string => Boolean(id)));
  if (linked.size > 0) {
    return params.rooms
      .filter((r) => linked.has(r.id))
      .reduce((s, r) => s + (r.square_footage || 0), 0);
  }
  const roomSf = params.rooms.reduce((s, r) => s + (r.square_footage || 0), 0);
  return roomSf > 0 ? roomSf : 0;
}

export function roomIdFromJustification(text: string | null | undefined): string | null {
  const m =
    /(?:^|\|)room_id:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i.exec(
      text || "",
    );
  return m?.[1] ?? null;
}

export function pluralize(qty: number, singular: string, plural = `${singular}s`): string {
  return `${qty} ${qty === 1 ? singular : plural}`;
}
