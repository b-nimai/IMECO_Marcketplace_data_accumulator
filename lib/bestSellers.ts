import * as XLSX from "xlsx";
import { normalizeText } from "./normalize";
import { CombinedRow } from "./combine";

const SKU_HEADERS = ["sku", "seller-sku", "seller sku code", "sku code"];

export interface BestSellerSet {
  skus: Set<string>;
  count: number;
}

// Parse a best-seller file and return the set of SKUs it contains.
export async function parseBestSellers(file: File): Promise<BestSellerSet> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: null,
  });

  const skus = new Set<string>();
  if (rows.length > 0) {
    const headers = Object.keys(rows[0]);
    const skuCol =
      headers.find((h) => SKU_HEADERS.includes(h.trim().toLowerCase())) ??
      headers[0];
    for (const r of rows) {
      const sku = normalizeText(r[skuCol]);
      if (sku) skus.add(sku);
    }
  }

  return { skus, count: skus.size };
}

export interface BestSellerMatch {
  /** Combined rows whose SKU appears in the best-seller file (table order). */
  matched: CombinedRow[];
  /** Best-seller SKUs that were NOT found anywhere in the workbook. */
  missingSkus: string[];
}

// Match the best-seller SKUs against the combined table (case-insensitive),
// reporting both the matched rows and the SKUs that could not be found.
export function matchBestSellers(
  rows: CombinedRow[],
  set: BestSellerSet,
): BestSellerMatch {
  const tableSkus = new Set(rows.map((r) => r.sku.toLowerCase()));
  const matchedLower = new Set<string>();
  const missingSkus: string[] = [];

  for (const sku of set.skus) {
    const lower = sku.toLowerCase();
    if (tableSkus.has(lower)) matchedLower.add(lower);
    else missingSkus.push(sku);
  }

  return {
    matched: rows.filter((r) => matchedLower.has(r.sku.toLowerCase())),
    missingSkus,
  };
}

// Keep only rows whose SKU is in the best-seller set (case-insensitive compare).
export function filterBestSellers(
  rows: CombinedRow[],
  set: BestSellerSet,
): CombinedRow[] {
  const lower = new Set(Array.from(set.skus, (s) => s.toLowerCase()));
  return rows.filter((r) => lower.has(r.sku.toLowerCase()));
}
