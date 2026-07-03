"use client";

import { useMemo } from "react";
import { MarketplaceData } from "@/lib/parseWorkbook";
import { MarketplaceId } from "@/lib/marketplaces";
import { MP_DOT } from "./marketplaceColors";

interface OverlapMatrixProps {
  /** Parsed marketplace tabs, in display order (only ones with SKUs count). */
  marketplaces: { id: MarketplaceId; label: string }[];
  data: MarketplaceData[];
  /** Best-seller SKUs (raw, any case); adds a ★ row when provided. */
  bestSellerSkus: Set<string> | null;
}

// For every marketplace: its own SKU count, the overlap with each other
// marketplace, and how many of its SKUs appear on ALL other marketplaces.
export default function OverlapMatrix({
  marketplaces,
  data,
  bestSellerSkus,
}: OverlapMatrixProps) {
  const { matrix, bestRow } = useMemo(() => {
    const sets = new Map<MarketplaceId, Set<string>>();
    for (const d of data) {
      sets.set(d.id, new Set(d.rows.map((r) => r.sku.toLowerCase())));
    }
    const matrix = marketplaces.map((m) => {
      const own = sets.get(m.id) ?? new Set<string>();
      const others = marketplaces.filter((o) => o.id !== m.id);
      const overlaps = others.map((o) => {
        const otherSet = sets.get(o.id) ?? new Set<string>();
        let n = 0;
        for (const s of own) if (otherSet.has(s)) n++;
        return { id: o.id, label: o.label, count: n };
      });
      let onAll = 0;
      for (const s of own) {
        if (others.every((o) => (sets.get(o.id) ?? new Set()).has(s))) onAll++;
      }
      return { ...m, total: own.size, overlaps, onAll };
    });

    // ★ Best sellers vs each marketplace (and vs all of them at once).
    let bestRow: {
      total: number;
      perMarketplace: { id: MarketplaceId; count: number }[];
      onAll: number;
    } | null = null;
    if (bestSellerSkus) {
      const best = new Set(Array.from(bestSellerSkus, (s) => s.toLowerCase()));
      const perMarketplace = marketplaces.map((m) => {
        const set = sets.get(m.id) ?? new Set<string>();
        let n = 0;
        for (const s of best) if (set.has(s)) n++;
        return { id: m.id, count: n };
      });
      let onAll = 0;
      for (const s of best) {
        if (marketplaces.every((m) => (sets.get(m.id) ?? new Set()).has(s)))
          onAll++;
      }
      bestRow = { total: best.size, perMarketplace, onAll };
    }

    return { matrix, bestRow };
  }, [marketplaces, data, bestSellerSkus]);

  if (marketplaces.length < 2) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <header className="border-b border-slate-100 px-4 py-3">
        <h2 className="text-sm font-bold text-slate-900">Marketplace overlap</h2>
        <p className="text-xs text-slate-500">
          For each tab: its total SKUs, how many of them also appear on each
          other marketplace, and how many are listed on every marketplace.
          {bestRow &&
            " The ★ row shows how many best-seller SKUs are found on each marketplace."}
        </p>
      </header>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr>
              <th className="px-4 py-2 font-semibold">Marketplace</th>
              <th className="px-4 py-2 text-right font-semibold">Total SKUs</th>
              {marketplaces.map((m) => (
                <th key={m.id} className="px-4 py-2 text-right font-semibold">
                  <span
                    aria-hidden
                    className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                    style={{ background: MP_DOT[m.id] }}
                  />
                  ∩ {m.label}
                </th>
              ))}
              <th className="px-4 py-2 text-right font-semibold text-emerald-700">
                On all {marketplaces.length}
              </th>
            </tr>
          </thead>
          <tbody>
            {matrix.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="whitespace-nowrap px-4 py-2 font-medium text-slate-800">
                  <span
                    aria-hidden
                    className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                    style={{ background: MP_DOT[row.id] }}
                  />
                  {row.label}
                </td>
                <td className="px-4 py-2 text-right font-semibold tabular-nums text-slate-900">
                  {row.total}
                </td>
                {marketplaces.map((col) =>
                  col.id === row.id ? (
                    <td
                      key={col.id}
                      className="px-4 py-2 text-right text-slate-300"
                    >
                      —
                    </td>
                  ) : (
                    <td
                      key={col.id}
                      className="px-4 py-2 text-right tabular-nums text-slate-700"
                    >
                      {row.overlaps.find((o) => o.id === col.id)?.count ?? 0}
                    </td>
                  ),
                )}
                <td className="px-4 py-2 text-right font-semibold tabular-nums text-emerald-700">
                  {row.onAll}
                </td>
              </tr>
            ))}
            {bestRow && (
              <tr className="border-t-2 border-amber-200 bg-amber-50/50">
                <td className="whitespace-nowrap px-4 py-2 font-medium text-amber-900">
                  <span aria-hidden className="mr-1.5 text-amber-500">
                    ★
                  </span>
                  Best sellers
                </td>
                <td className="px-4 py-2 text-right font-semibold tabular-nums text-amber-900">
                  {bestRow.total}
                </td>
                {marketplaces.map((col) => (
                  <td
                    key={col.id}
                    className="px-4 py-2 text-right tabular-nums text-amber-900"
                  >
                    {bestRow.perMarketplace.find((o) => o.id === col.id)
                      ?.count ?? 0}
                  </td>
                ))}
                <td className="px-4 py-2 text-right font-semibold tabular-nums text-emerald-700">
                  {bestRow.onAll}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
