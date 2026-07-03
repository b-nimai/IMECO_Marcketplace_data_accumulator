import * as XLSX from "xlsx";
import {
  MARKETPLACES,
  MarketplaceConfig,
  MarketplaceId,
} from "./marketplaces";
import { normalizeLink, normalizePrice, normalizeText } from "./normalize";

export interface MarketplaceRow {
  sku: string;
  name: string | null;
  price: number | null;
  mrp: number | null;
  link: string | null;
}

export interface MarketplaceData {
  id: MarketplaceId;
  label: string;
  tabName: string;
  rows: MarketplaceRow[];
  /** True when the tab has no SKU column and therefore cannot be joined. */
  missingSku: boolean;
  rawRowCount: number;
}

export interface ParsedWorkbook {
  marketplaces: MarketplaceData[];
  warnings: string[];
}

type RawRow = Record<string, unknown>;

// Case-insensitive, trimmed lookup of the first candidate header present.
function resolveColumn(headers: string[], candidates: string[]): string | null {
  const lower = new Map(headers.map((h) => [h.trim().toLowerCase(), h]));
  for (const c of candidates) {
    const hit = lower.get(c.trim().toLowerCase());
    if (hit) return hit;
  }
  return null;
}

function matchConfig(sheetName: string): MarketplaceConfig | undefined {
  const n = sheetName.trim().toLowerCase();
  return MARKETPLACES.find((m) =>
    m.tabNames.some((t) => t.trim().toLowerCase() === n),
  );
}

function parseSheet(
  cfg: MarketplaceConfig,
  sheetName: string,
  sheet: XLSX.WorkSheet,
): MarketplaceData {
  const rows = XLSX.utils.sheet_to_json<RawRow>(sheet, { defval: null });
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];

  const skuCol = resolveColumn(headers, cfg.columns.sku);
  const nameCol = resolveColumn(headers, cfg.columns.name);
  const priceCol = resolveColumn(headers, cfg.columns.price);
  const mrpCol = resolveColumn(headers, cfg.columns.mrp);
  const linkCol = resolveColumn(headers, cfg.columns.link);

  const out: MarketplaceRow[] = [];
  if (skuCol) {
    for (const r of rows) {
      const sku = normalizeText(r[skuCol]);
      if (!sku) continue;
      out.push({
        sku,
        name: nameCol ? normalizeText(r[nameCol]) : null,
        price: priceCol ? normalizePrice(r[priceCol]) : null,
        mrp: mrpCol ? normalizePrice(r[mrpCol]) : null,
        link: linkCol ? normalizeLink(r[linkCol]) : null,
      });
    }
  }

  return {
    id: cfg.id,
    label: cfg.label,
    tabName: sheetName,
    rows: out,
    missingSku: !skuCol,
    rawRowCount: rows.length,
  };
}

export async function parseWorkbook(file: File): Promise<ParsedWorkbook> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });

  const marketplaces: MarketplaceData[] = [];
  const warnings: string[] = [];
  const seen = new Set<MarketplaceId>();

  for (const sheetName of wb.SheetNames) {
    const cfg = matchConfig(sheetName);
    if (!cfg || seen.has(cfg.id)) continue;
    seen.add(cfg.id);
    const data = parseSheet(cfg, sheetName, wb.Sheets[sheetName]);
    marketplaces.push(data);
    if (data.missingSku) {
      warnings.push(
        `${cfg.label} tab has no SKU column — cannot match; it will populate once a SKU column is added.`,
      );
    }
  }

  if (marketplaces.length === 0) {
    warnings.push(
      "No recognized marketplace tabs found. Expected tabs named Amazon, Flipkart, Myntra or Blinkit.",
    );
  }

  return { marketplaces, warnings };
}
