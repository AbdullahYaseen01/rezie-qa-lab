import {
  DRY_DAYS_DEFAULT,
  WORK_TYPE_ORDER,
  equipmentFromSquareFootage,
  roomWetGeometry,
  type CatalogItem,
  type ClaimRoom,
} from "./catalog";

export type MappedEstimateLine = {
  code: string;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total_price: number;
  category: string;
  photo_document_ids: string[];
  justification: string | null;
  sort_order: number;
};

export type MappedEstimateMark = {
  photo_document_id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
};

function clampQuantity(qty: number, unit: string): number {
  if (!Number.isFinite(qty) || qty <= 0) return 1;
  const u = unit.toUpperCase();
  if (u === "EA") return Math.min(Math.round(qty), 40);
  if (u === "DAY" || u === "WK") return Math.min(Math.round(qty), 21);
  if (u === "LF") return Math.min(Math.round(qty), 400);
  if (u === "SF") return Math.min(Math.round(qty), 2500);
  return Math.min(qty, 9999);
}

function workTypeRank(category: string): number {
  const i = WORK_TYPE_ORDER.indexOf(category as (typeof WORK_TYPE_ORDER)[number]);
  return i === -1 ? 99 : i;
}

function photoIdsForRoom(
  room: ClaimRoom,
  rooms: ClaimRoom[],
  photos: Array<{ id: string; room_id?: string | null }>,
): string[] {
  const tagged = photos.filter((p) => p.room_id === room.id).map((p) => p.id);
  if (tagged.length) return tagged;
  const idx = rooms.findIndex((r) => r.id === room.id);
  const byIndex = photos[idx];
  if (byIndex && !byIndex.room_id) return [byIndex.id];
  return [];
}

function pushLine(
  lines: MappedEstimateLine[],
  catalog: CatalogItem[],
  code: string,
  quantity: number,
  photoIds: string[],
  justification: string,
): void {
  const item = catalog.find((c) => c.code === code);
  if (!item || quantity <= 0) return;
  lines.push({
    code: item.code,
    description: item.description,
    quantity: clampQuantity(quantity, item.unit),
    unit: item.unit,
    unit_price: 0,
    total_price: 0,
    category: item.category,
    photo_document_ids: photoIds,
    justification,
    sort_order: lines.length,
  });
}

export function buildMeasuredWaterScope(
  catalog: CatalogItem[],
  rooms: ClaimRoom[],
  photos: Array<{ id: string; room_id?: string | null }>,
  dryDays = DRY_DAYS_DEFAULT,
): MappedEstimateLine[] {
  const measured = rooms.filter((r) => r.square_footage > 0);
  if (!measured.length) return [];
  const lines: MappedEstimateLine[] = [];
  const floorTotal = measured.reduce((s, r) => s + r.square_footage, 0);
  let drywallTotal = 0;

  for (const room of measured) {
    const g = roomWetGeometry(room.square_footage);
    drywallTotal += g.drywallSf;
    const ids = photoIdsForRoom(room, measured, photos);
    const why = `room_id:${room.id}|${room.name}: ${g.floorSf} SF floor / ${g.baseLf} LF wet walls.`;
    pushLine(lines, catalog, "WTR-EXT", g.floorSf, ids, why);
    pushLine(lines, catalog, "DEM-LVP", g.floorSf, ids, why);
    pushLine(lines, catalog, "DEM-UND", g.floorSf, ids, why);
    pushLine(lines, catalog, "DEM-BASE", g.baseLf, ids, why);
    pushLine(lines, catalog, "DEM-DW", g.drywallSf, ids, `${why} 2-ft flood cut.`);
    pushLine(lines, catalog, "REC-DW", g.drywallSf, ids, why);
    pushLine(lines, catalog, "REC-TEX", g.drywallSf, ids, why);
    pushLine(lines, catalog, "REC-PRIME", g.drywallSf, ids, why);
    pushLine(lines, catalog, "REC-PAINT", g.paintSf, ids, `${why} Full wet-wall height.`);
    pushLine(lines, catalog, "REC-BASE", g.baseLf, ids, why);
    pushLine(lines, catalog, "REC-UND", g.floorSf, ids, why);
    pushLine(lines, catalog, "REC-LVP", g.floorSf, ids, why);
  }

  const eq = equipmentFromSquareFootage(floorTotal);
  const none: string[] = [];
  const dur = `duration_days:${dryDays}`;
  pushLine(lines, catalog, "WTR-CLS", floorTotal, none, `Anti-microbial on ${floorTotal} SF wet floor.`);
  pushLine(
    lines,
    catalog,
    "CLN-HEPA",
    floorTotal + drywallTotal,
    none,
    `HEPA vacuum ${floorTotal} SF floor + ${drywallTotal} SF exposed wall.`,
  );
  pushLine(lines, catalog, "CLN-FLOOR", floorTotal, none, `Clean floors after extraction (${floorTotal} SF).`);
  pushLine(lines, catalog, "CLN-FINAL", floorTotal, none, `Final construction cleaning (${floorTotal} SF).`);
  pushLine(lines, catalog, "DEM-HAUL", 1, none, "Debris haul-off for demolished materials.");
  pushLine(lines, catalog, "DRY-SETUP", 1, none, `Place drying equipment. ${dur}`);
  pushLine(
    lines,
    catalog,
    "DRY-AFD",
    eq.airMovers,
    none,
    `Air movers: 1 per 40 SF of ${floorTotal} SF wet floor (${eq.airMovers} units). ${dur}`,
  );
  pushLine(
    lines,
    catalog,
    "DRY-LGR",
    eq.dehumidifiers,
    none,
    `LGR dehumidifier for ${floorTotal} SF chamber. ${dur}`,
  );
  pushLine(lines, catalog, "DRY-DOWN", 1, none, `Remove drying equipment after ${dryDays} days. ${dur}`);
  pushLine(lines, catalog, "WTR-MON", dryDays, none, `Daily moisture monitoring, ${dryDays} follow-up visits. ${dur}`);

  return lines.sort(
    (a, b) => workTypeRank(a.category) - workTypeRank(b.category) || a.sort_order - b.sort_order,
  );
}

export function defaultWaterMarks(photoIds: string[]): MappedEstimateMark[] {
  const marks: MappedEstimateMark[] = [];
  for (const photoId of photoIds) {
    marks.push(
      {
        photo_document_id: photoId,
        x: 0.08,
        y: 0.52,
        w: 0.84,
        h: 0.4,
        label: "standing water",
      },
      {
        photo_document_id: photoId,
        x: 0.1,
        y: 0.28,
        w: 0.8,
        h: 0.26,
        label: "lower-wall stain",
      },
    );
  }
  return marks;
}

export function exportScopeCsv(lines: MappedEstimateLine[]): string {
  const cols = [
    "room_id",
    "cause",
    "evidence_source",
    "quantity",
    "unit",
    "duration_days",
    "work_code",
    "notes",
  ];
  const rows = lines.map((l) => {
    const room = /room_id:([0-9a-f-]{36})/i.exec(l.justification ?? "")?.[1] ?? "";
    const dur = /duration_days:(\d+)/.exec(l.justification ?? "")?.[1] ?? "";
    return [
      room,
      "Dishwasher potable-water supply connector failure",
      l.photo_document_ids.join("|"),
      String(l.quantity),
      l.unit,
      dur,
      l.code,
      (l.justification ?? "").replaceAll(",", ";"),
    ].join(",");
  });
  return [cols.join(","), ...rows].join("\n");
}
