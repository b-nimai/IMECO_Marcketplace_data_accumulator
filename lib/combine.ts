import { MARKETPLACES, MarketplaceId } from "./marketplaces";
import { MarketplaceData } from "./parseWorkbook";

export interface Cell {
  price: number | null;
  link: string | null;
}

export interface CombinedRow {
  sku: string;
  name: string | null;
  mrp: number | null;
  cells: Record<MarketplaceId, Cell>;
}

export interface CombinedTable {
  /** Marketplaces present in the upload, in priority order (drives columns). */
  activeMarketplaces: { id: MarketplaceId; label: string }[];
  rows: CombinedRow[];
}

function emptyCells(): Record<MarketplaceId, Cell> {
  return {
    amazon: { price: null, link: null },
    flipkart: { price: null, link: null },
    myntra: { price: null, link: null },
    blinkit: { price: null, link: null },
  };
}

// Pick the "best" product name: longest non-empty. Callers feed candidates in
// marketplace-priority order, so `>` (not `>=`) keeps the earlier one on ties.
function bestName(current: string | null, candidate: string | null): string | null {
  if (!candidate) return current;
  if (!current) return candidate;
  return candidate.length > current.length ? candidate : current;
}

export function combine(marketplaces: MarketplaceData[]): CombinedTable {
  // Order the present marketplaces by the global priority in MARKETPLACES.
  const active = MARKETPLACES.filter((m) =>
    marketplaces.some((d) => d.id === m.id),
  ).map((m) => ({ id: m.id, label: m.label }));

  const byId = new Map(marketplaces.map((d) => [d.id, d]));
  const map = new Map<string, CombinedRow>();

  // Iterate in priority order so name/MRP tie-breaks favor higher-priority tabs.
  for (const { id } of active) {
    const data = byId.get(id);
    if (!data) continue;
    for (const r of data.rows) {
      let row = map.get(r.sku);
      if (!row) {
        row = { sku: r.sku, name: null, mrp: null, cells: emptyCells() };
        map.set(r.sku, row);
      }
      row.cells[id] = { price: r.price, link: r.link };
      row.name = bestName(row.name, r.name);
      if (row.mrp === null && r.mrp !== null) row.mrp = r.mrp;
    }
  }

  const rows = Array.from(map.values()).sort((a, b) =>
    a.sku.localeCompare(b.sku),
  );

  return { activeMarketplaces: active, rows };
}
