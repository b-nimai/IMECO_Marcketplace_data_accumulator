"use client";

import { useEffect, useMemo, useState } from "react";
import { CombinedRow } from "@/lib/combine";
import { MarketplaceId } from "@/lib/marketplaces";
import { formatPrice } from "@/lib/normalize";
import { MP_DOT } from "./marketplaceColors";

interface ResultTableProps {
  rows: CombinedRow[];
  active: { id: MarketplaceId; label: string }[];
  /** Lower-cased best-seller SKUs; rows in this set get a ★ marker. */
  bestSkus: Set<string> | null;
}

const PAGE_SIZES = [25, 50, 100];

function LinkCell({ href }: { href: string | null }) {
  if (!href) return <td className="border-b border-slate-100 px-3 py-2" />;
  return (
    <td className="border-b border-slate-100 px-3 py-2">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
      >
        Open
      </a>
    </td>
  );
}

export default function ResultTable({ rows, active, bestSkus }: ResultTableProps) {
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));

  // Snap back into range whenever the row set shrinks or the page size grows.
  useEffect(() => {
    setPage((p) => Math.min(p, Math.max(1, Math.ceil(rows.length / pageSize) || 1)));
  }, [rows, pageSize]);

  const pageRows = useMemo(
    () => rows.slice((page - 1) * pageSize, page * pageSize),
    [rows, page, pageSize],
  );

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="font-medium text-slate-700">No products to show</p>
        <p className="mt-1 text-sm text-slate-500">
          No rows match the current search or filter. Clear them to see the
          full list.
        </p>
      </div>
    );
  }

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, rows.length);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="max-h-[70vh] overflow-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-slate-100 text-left text-slate-700">
            <tr>
              <th className="px-3 py-2 font-semibold">SKU</th>
              <th className="px-3 py-2 font-semibold">Product Name</th>
              <th className="px-3 py-2 font-semibold">MRP</th>
              {active.map((m) => (
                <th
                  key={m.id}
                  colSpan={2}
                  className="border-l border-slate-200 px-3 py-2 text-center font-semibold"
                >
                  <span
                    aria-hidden
                    className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                    style={{ background: MP_DOT[m.id] }}
                  />
                  {m.label}
                </th>
              ))}
            </tr>
            <tr className="text-xs text-slate-500">
              <th className="px-3 py-1" />
              <th className="px-3 py-1" />
              <th className="px-3 py-1" />
              {active.map((m) => (
                <FragmentHead key={m.id} />
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r) => {
              const isBest = bestSkus?.has(r.sku.toLowerCase()) ?? false;
              return (
                <tr key={r.sku} className="odd:bg-white even:bg-slate-50/60">
                  <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2 font-mono text-xs">
                    {isBest && (
                      <span
                        className="mr-1 text-amber-500"
                        title="Best seller"
                        aria-label="Best seller"
                      >
                        ★
                      </span>
                    )}
                    {r.sku}
                  </td>
                  <td className="max-w-md border-b border-slate-100 px-3 py-2">
                    {r.name ?? ""}
                  </td>
                  <td className="border-b border-slate-100 px-3 py-2 tabular-nums">
                    {formatPrice(r.mrp)}
                  </td>
                  {active.map((m) => (
                    <FragmentBody key={m.id} row={r} id={m.id} />
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-600">
        <span>
          Showing <strong className="font-semibold text-slate-800">{from}–{to}</strong> of{" "}
          <strong className="font-semibold text-slate-800">{rows.length}</strong> products
        </span>

        <label className="ml-auto flex items-center gap-2">
          <span className="text-xs text-slate-500">Rows per page</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <nav className="flex items-center gap-1" aria-label="Pagination">
          <button
            type="button"
            onClick={() => setPage(1)}
            disabled={page === 1}
            className="rounded-lg px-2 py-1 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="First page"
          >
            «
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg px-2 py-1 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous page"
          >
            ‹ Prev
          </button>
          <span className="px-2 tabular-nums">
            Page {page} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            disabled={page === pageCount}
            className="rounded-lg px-2 py-1 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next page"
          >
            Next ›
          </button>
          <button
            type="button"
            onClick={() => setPage(pageCount)}
            disabled={page === pageCount}
            className="rounded-lg px-2 py-1 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Last page"
          >
            »
          </button>
        </nav>
      </footer>
    </div>
  );
}

function FragmentHead() {
  return (
    <>
      <th className="border-l border-slate-200 px-3 py-1 font-normal">
        Selling Price
      </th>
      <th className="px-3 py-1 font-normal">Link</th>
    </>
  );
}

function FragmentBody({ row, id }: { row: CombinedRow; id: MarketplaceId }) {
  const cell = row.cells[id];
  return (
    <>
      <td className="whitespace-nowrap border-b border-l border-slate-100 px-3 py-2 tabular-nums">
        {cell.price === null ? (
          <span className="text-slate-300" title="No price on this marketplace">
            —
          </span>
        ) : (
          formatPrice(cell.price)
        )}
      </td>
      <LinkCell href={cell.link} />
    </>
  );
}
