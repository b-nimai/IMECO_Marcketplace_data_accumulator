// Turn a raw cell value (e.g. "₹200.00", "₹2,299", 189, "nan", "") into a clean
// number, or null when there is no usable value (out of stock, blank, etc.).
export function normalizePrice(raw: unknown): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;

  let s = String(raw).trim();
  if (!s) return null;
  if (s.toLowerCase() === "nan") return null;

  // Strip currency symbols, commas and whitespace; keep digits, dot and sign.
  s = s.replace(/[₹,\s]/g, "").replace(/[^0-9.\-]/g, "");
  if (!s || s === "-" || s === ".") return null;

  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

// Clean a text cell to a trimmed string, or null when empty / "nan".
export function normalizeText(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim();
  if (!s || s.toLowerCase() === "nan") return null;
  return s;
}

// A link must both be non-empty and look like an http(s) URL.
export function normalizeLink(raw: unknown): string | null {
  const s = normalizeText(raw);
  if (!s) return null;
  return /^https?:\/\//i.test(s) ? s : null;
}

// Format a number for display / export (drop trailing ".00").
export function formatPrice(n: number | null): string {
  if (n === null) return "";
  return Number.isInteger(n) ? String(n) : String(n);
}
