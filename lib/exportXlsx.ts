import * as XLSX from "xlsx";
import { CombinedRow } from "./combine";
import { MarketplaceId } from "./marketplaces";

export interface ExportColumn {
  id: MarketplaceId;
  label: string;
}

// Build the flat header + row objects matching the on-screen table, then trigger
// a browser download of an .xlsx file. Best-seller SKUs are prefixed with ★
// when a best-seller set (lower-cased SKUs) is provided.
export function exportToXlsx(
  rows: CombinedRow[],
  active: ExportColumn[],
  bestSkus: Set<string> | null = null,
  filename = "combined-prices.xlsx",
): void {
  const records = rows.map((r) => {
    const isBest = bestSkus?.has(r.sku.toLowerCase()) ?? false;
    const rec: Record<string, string | number> = {
      SKU: isBest ? `★ ${r.sku}` : r.sku,
      "Product Name": r.name ?? "",
      MRP: r.mrp ?? "",
    };
    for (const m of active) {
      rec[`${m.label} Selling Price`] = r.cells[m.id].price ?? "";
      rec[`${m.label} Product Link`] = r.cells[m.id].link ?? "";
    }
    return rec;
  });

  const ws = XLSX.utils.json_to_sheet(records);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Combined");
  XLSX.writeFile(wb, filename);
}
