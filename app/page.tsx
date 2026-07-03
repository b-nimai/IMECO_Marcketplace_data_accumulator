"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import FileDrop from "@/components/FileDrop";
import ResultTable from "@/components/ResultTable";
import IssuesPanel, { CoverageGap } from "@/components/IssuesPanel";
import OverlapMatrix from "@/components/OverlapMatrix";
import { MP_DOT } from "@/components/marketplaceColors";
import { parseWorkbook, ParsedWorkbook } from "@/lib/parseWorkbook";
import { combine } from "@/lib/combine";
import {
  BestSellerSet,
  matchBestSellers,
  parseBestSellers,
} from "@/lib/bestSellers";
import { exportToXlsx } from "@/lib/exportXlsx";

export default function Home() {
  const [workbook, setWorkbook] = useState<ParsedWorkbook | null>(null);
  const [workbookName, setWorkbookName] = useState<string | null>(null);
  const [bestSellers, setBestSellers] = useState<BestSellerSet | null>(null);
  const [bestSellerName, setBestSellerName] = useState<string | null>(null);
  const [onlyBest, setOnlyBest] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const table = useMemo(
    () => (workbook ? combine(workbook.marketplaces) : null),
    [workbook],
  );

  // Best-seller matching: which rows matched, and which SKUs weren't found.
  const bestMatch = useMemo(() => {
    if (!table || !bestSellers) return null;
    return matchBestSellers(table.rows, bestSellers);
  }, [table, bestSellers]);

  const bestSkus = useMemo(() => {
    if (!bestSellers) return null;
    return new Set(Array.from(bestSellers.skus, (s) => s.toLowerCase()));
  }, [bestSellers]);

  // Products with no price on an active marketplace (per marketplace).
  const coverage = useMemo<CoverageGap[]>(() => {
    if (!table || !workbook) return [];
    const tabRows = new Map(
      workbook.marketplaces.map((d) => [d.id, d.rawRowCount]),
    );
    return table.activeMarketplaces
      .map((m) => {
        const missing = table.rows.filter((r) => r.cells[m.id].price === null);
        return {
          ...m,
          missing,
          tabRowCount: tabRows.get(m.id) ?? 0,
          pricedCount: table.rows.length - missing.length,
        };
      })
      .filter((c) => c.missing.length > 0);
  }, [table, workbook]);

  const issueCount =
    (workbook?.warnings.length ?? 0) +
    coverage.length +
    (bestMatch && bestMatch.missingSkus.length > 0 ? 1 : 0);

  const visibleRows = useMemo(() => {
    if (!table) return [];
    let rows = table.rows;
    if (onlyBest && bestMatch) rows = bestMatch.matched;
    const q = search.trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (r) =>
          r.sku.toLowerCase().includes(q) ||
          (r.name?.toLowerCase().includes(q) ?? false),
      );
    }
    return rows;
  }, [table, onlyBest, bestMatch, search]);

  async function handleWorkbook(file: File) {
    setError(null);
    try {
      const parsed = await parseWorkbook(file);
      setWorkbook(parsed);
      setWorkbookName(file.name);
    } catch (e) {
      setError(`Could not read workbook: ${(e as Error).message}`);
    }
  }

  async function handleBestSellers(file: File) {
    setError(null);
    try {
      const set = await parseBestSellers(file);
      setBestSellers(set);
      setBestSellerName(file.name);
    } catch (e) {
      setError(`Could not read best-seller file: ${(e as Error).message}`);
    }
  }

  function handleDownload() {
    if (!table) return;
    exportToXlsx(visibleRows, table.activeMarketplaces, bestSkus);
  }

  return (
    <div className="mx-auto max-w-[1400px] p-4 lg:p-6">
      {/* ── Top bar ─────────────────────────────────────────────── */}
      <header className="mb-4 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
          <Image
            src="/imeco_logo.png"
            alt="imeco"
            width={96}
            height={28}
            className="h-7 w-auto"
            priority
          />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Price Accumulator
          </h1>
          <p className="text-sm text-slate-500">
            Combine Amazon, Flipkart, Myntra &amp; Blinkit into one SKU-level
            price view — runs fully in your browser.
          </p>
        </div>

        <div className="ml-auto flex items-center gap-3">
          {table && (
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">
              <span aria-hidden>✓</span>
              {table.rows.length} products combined
            </span>
          )}
          <button
            type="button"
            onClick={handleDownload}
            disabled={!table}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ⬇ Export Excel{table ? ` (${visibleRows.length})` : ""}
          </button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[320px,1fr]">
        {/* ── Sidebar: input & stats ──────────────────────────────── */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Input
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                table
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {table ? "Ready" : "Waiting for file"}
            </span>
          </div>

          <div className="space-y-2">
            <FileDrop
              title="D2C SP Tracker workbook"
              hint="Excel with Amazon / Flipkart / Myntra / Blinkit tabs"
              accept=".xlsx,.xls,.csv"
              fileName={workbookName}
              onFile={handleWorkbook}
            />
            <FileDrop
              title="Best-selling products (optional)"
              hint="Excel/CSV with a SKU column — enables the ★ filter"
              accept=".xlsx,.xls,.csv"
              fileName={bestSellerName}
              onFile={handleBestSellers}
            />
          </div>

          {/* Stat tiles */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <StatTile label="Total products" value={table ? table.rows.length : 0} />
            <StatTile
              label="Best sellers"
              value={bestMatch ? bestMatch.matched.length : 0}
              accent="emerald"
            />
            <StatTile
              label="Issues"
              value={issueCount}
              accent={issueCount > 0 ? "amber" : undefined}
            />
            <StatTile
              label="Marketplaces"
              value={table ? table.activeMarketplaces.length : 0}
            />
          </div>

          {table && workbook && (
            <div className="mt-2 space-y-1 rounded-lg bg-slate-50 px-3 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Priced / listed per marketplace
              </p>
              {table.activeMarketplaces.map((m) => {
                const priced = table.rows.filter(
                  (r) => r.cells[m.id].price !== null,
                ).length;
                const listed =
                  workbook.marketplaces.find((d) => d.id === m.id)?.rows
                    .length ?? 0;
                return (
                  <p
                    key={m.id}
                    className="flex items-center gap-2 text-sm text-slate-700"
                    title={`${m.label} tab lists ${listed} SKUs; ${priced} of them have a price`}
                  >
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full"
                      style={{ background: MP_DOT[m.id] }}
                    />
                    {m.label}
                    <span className="ml-auto tabular-nums">
                      <span className="font-semibold text-slate-900">
                        {priced}
                      </span>
                      <span className="text-slate-400"> / {listed}</span>
                    </span>
                  </p>
                );
              })}
              <p className="pt-1 text-[11px] leading-snug text-slate-400">
                SKUs with a price / total SKUs on that tab. A SKU can be listed
                but have no price (out of stock or blank cell).
              </p>
            </div>
          )}

          <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
            <p className="font-semibold text-slate-600">Workbook format</p>
            <p className="mt-1">
              One tab per marketplace, each with a <code>SKU</code> column plus
              price / MRP / product-URL columns. Tabs without a SKU column are
              listed under issues.
            </p>
          </div>

          <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
            Files are processed entirely in your browser and never uploaded
            anywhere.
          </div>
        </aside>

        {/* ── Main: price report ──────────────────────────────────── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div>
              <h2 className="font-bold text-slate-900">Price Report</h2>
              <p className="text-sm text-slate-500">
                {table
                  ? `${visibleRows.length} of ${table.rows.length} products shown`
                  : "Load the tracker workbook to preview product rows here."}
              </p>
            </div>

            {table && (
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKU or product name…"
                  className="w-60 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  disabled={!bestSellers}
                  onClick={() => setOnlyBest((v) => !v)}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    onlyBest
                      ? "bg-amber-500 text-white hover:bg-amber-600"
                      : "bg-slate-100 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200"
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                  title={
                    bestSellers
                      ? undefined
                      : "Upload a best-seller file to enable this"
                  }
                >
                  ★ Best sellers{bestMatch ? ` (${bestMatch.matched.length})` : ""}
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <p className="font-medium">Something went wrong reading the file</p>
              <p className="mt-0.5">{error}</p>
            </div>
          )}

          {table ? (
            <>
              <ResultTable
                rows={visibleRows}
                active={table.activeMarketplaces}
                bestSkus={bestSkus}
              />
              <div className="mt-4">
                <OverlapMatrix
                  marketplaces={table.activeMarketplaces}
                  data={workbook?.marketplaces ?? []}
                  bestSellerSkus={bestSellers ? bestSellers.skus : null}
                />
              </div>
              <div className="mt-4">
                <IssuesPanel
                  warnings={workbook?.warnings ?? []}
                  coverage={coverage}
                  totalRows={table.rows.length}
                  bestSellerMissing={bestMatch ? bestMatch.missingSkus : null}
                  bestSellerMatched={bestMatch ? bestMatch.matched.length : 0}
                  bestSellerTotal={bestSellers ? bestSellers.count : 0}
                />
              </div>
            </>
          ) : (
            !error && (
              <div className="grid min-h-[420px] place-items-center rounded-xl border border-slate-100 bg-slate-50/50">
                <div className="text-center">
                  <p className="font-semibold text-slate-700">No sheet loaded</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Upload the D2C SP Tracker workbook on the left to build the
                    combined price table.
                  </p>
                </div>
              </div>
            )
          )}
        </section>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "emerald" | "amber";
}) {
  const ring =
    accent === "emerald"
      ? "border-emerald-200 bg-emerald-50/60"
      : accent === "amber"
        ? "border-amber-200 bg-amber-50/60"
        : "border-slate-200 bg-white";
  return (
    <div className={`rounded-lg border px-2.5 py-2 ${ring}`}>
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className="text-lg font-bold leading-tight tabular-nums text-slate-900">
        {value}
      </p>
    </div>
  );
}
