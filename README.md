# Marketplace Price Accumulator

A browser tool that combines IMECO's **D2C SP Tracker** workbook (Amazon, Flipkart,
Myntra, Blinkit tabs) into a single **one-row-per-SKU** price comparison table, with an
optional **Best Sellers only** filter and Excel export.

Everything runs client-side with [SheetJS](https://sheetjs.com) — no backend, no uploads;
your files never leave the browser. Built with Next.js so it deploys to Vercel with zero
config.

## How it works

1. Upload the **D2C SP Tracker** workbook. The tool auto-detects the `Amazon`, `Flipkart`,
   `Myntra` and `Blinkit` tabs and joins them on the shared **SKU** column.
2. Each output row shows: `SKU`, `Product Name` (the most descriptive across marketplaces),
   `MRP`, then a **Selling Price + Link** pair per marketplace.
3. Prices such as `₹2,299` are normalized to numbers; out-of-stock (`nan`) cells are left
   blank.
4. Upload a **Best-selling products** file (any sheet with a `SKU` column) and click
   **Best Sellers only** to filter the table.
5. Click **Download Excel** to export exactly what is on screen.

### Robustness

- Any marketplace tab that is missing from the workbook simply has its two columns dropped.
- **Blinkit** currently ships without a SKU column, so it cannot be joined yet — a warning
  banner is shown and its cells stay blank. The moment a future Blinkit export includes a
  `SKU` column it auto-joins like the others (column mapping lives in `lib/marketplaces.ts`).

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (Vercel-ready)
```

## Deploy to Vercel

Push this repo to GitHub and import it in Vercel (Framework preset: **Next.js**). No
environment variables or settings are required.

## Layout

```
app/            Next.js App Router page + layout
components/      FileDrop, ResultTable
lib/            marketplaces (config), parseWorkbook, normalize, combine,
                bestSellers, exportXlsx
```
