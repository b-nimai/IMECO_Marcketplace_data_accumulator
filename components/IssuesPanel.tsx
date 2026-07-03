"use client";

import { CombinedRow } from "@/lib/combine";
import { MarketplaceId } from "@/lib/marketplaces";
import { MP_DOT } from "./marketplaceColors";

export interface CoverageGap {
  id: MarketplaceId;
  label: string;
  /** Rows that have no price on this marketplace. */
  missing: CombinedRow[];
  /** How many rows the marketplace's own tab contains in the workbook. */
  tabRowCount: number;
  /** How many combined rows DO have a price on this marketplace. */
  pricedCount: number;
}

interface IssuesPanelProps {
  warnings: string[];
  coverage: CoverageGap[];
  totalRows: number;
  /** Best-seller SKUs not found in the workbook; null = no file uploaded. */
  bestSellerMissing: string[] | null;
  bestSellerMatched: number;
  bestSellerTotal: number;
}

function SkuChips({ skus }: { skus: string[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {skus.map((sku) => (
        <code
          key={sku}
          className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 ring-1 ring-slate-200"
        >
          {sku}
        </code>
      ))}
    </div>
  );
}

export default function IssuesPanel({
  warnings,
  coverage,
  totalRows,
  bestSellerMissing,
  bestSellerMatched,
  bestSellerTotal,
}: IssuesPanelProps) {
  const hasBestSellerIssue =
    bestSellerMissing !== null && bestSellerMissing.length > 0;
  const issueCount =
    warnings.length + coverage.length + (hasBestSellerIssue ? 1 : 0);

  if (issueCount === 0) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        <span aria-hidden>✓</span>
        <span>
          Everything matched — all {totalRows} products have a price on every
          marketplace
          {bestSellerMissing !== null &&
            `, and all ${bestSellerTotal} best-seller SKUs were found`}
          .
        </span>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50/70">
      <header className="flex items-center gap-2 border-b border-amber-200/70 px-4 py-2.5">
        <span
          aria-hidden
          className="grid h-5 w-5 place-items-center rounded-full bg-amber-400 text-[11px] font-bold text-amber-950"
        >
          !
        </span>
        <h2 className="text-sm font-semibold text-amber-900">
          {issueCount} thing{issueCount === 1 ? "" : "s"} to check
        </h2>
      </header>

      <div className="divide-y divide-amber-200/60 px-4 text-sm text-amber-900">
        {warnings.map((w, i) => (
          <p key={i} className="py-2.5">
            {w}
          </p>
        ))}

        {hasBestSellerIssue && bestSellerMissing && (
          <details className="group py-2.5">
            <summary className="cursor-pointer list-none">
              <span className="font-medium">
                {bestSellerMissing.length} of {bestSellerTotal} best-seller
                SKUs not found in the workbook
              </span>{" "}
              <span className="text-amber-700">
                ({bestSellerMatched} matched) — click to see which SKUs are
                missing
                <span className="ml-1 inline-block transition group-open:rotate-90">
                  ›
                </span>
              </span>
            </summary>
            <p className="mt-2 text-xs text-amber-800">
              These SKUs are listed in the best-seller file but do not appear
              on any marketplace tab. Check for typos or renamed SKUs:
            </p>
            <SkuChips skus={bestSellerMissing} />
          </details>
        )}

        {coverage.map((c) => (
          <details key={c.id} className="group py-2.5">
            <summary className="cursor-pointer list-none">
              <span
                aria-hidden
                className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                style={{ background: MP_DOT[c.id] }}
              />
              <span className="font-medium">
                {c.label}: only {c.pricedCount} of the {totalRows} combined
                products have a price
              </span>{" "}
              <span className="text-amber-700">
                — its tab contains {c.tabRowCount} product
                {c.tabRowCount === 1 ? "" : "s"}; click to see the{" "}
                {c.missing.length} without a {c.label} price
                <span className="ml-1 inline-block transition group-open:rotate-90">
                  ›
                </span>
              </span>
            </summary>
            <p className="mt-2 text-xs text-amber-800">
              The {c.label} tab has {c.tabRowCount} product
              {c.tabRowCount === 1 ? "" : "s"}, so most of these are simply not
              listed on {c.label}. The rest can be out of stock or a SKU
              spelled differently between tabs. Products without a {c.label}{" "}
              price:
            </p>
            <SkuChips skus={c.missing.map((r) => r.sku)} />
          </details>
        ))}
      </div>
    </section>
  );
}
