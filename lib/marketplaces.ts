// Declarative configuration for each marketplace tab found inside the
// "D2C SP Tracker" workbook. Adding a new marketplace, renamed column, or the
// future Blinkit-with-SKU export is just an edit here — no logic changes.

export type MarketplaceId = "amazon" | "flipkart" | "myntra" | "blinkit";

export interface MarketplaceConfig {
  id: MarketplaceId;
  label: string;
  /** Candidate worksheet/tab names (matched case-insensitively, trimmed). */
  tabNames: string[];
  /** Candidate header names for each logical field (first match wins). */
  columns: {
    sku: string[];
    name: string[];
    price: string[];
    mrp: string[];
    link: string[];
  };
}

// Priority order also decides the "best" product-name / MRP tie-breaks and the
// left-to-right order of price/link column pairs in the output table.
export const MARKETPLACES: MarketplaceConfig[] = [
  {
    id: "amazon",
    label: "Amazon",
    tabNames: ["amazon"],
    columns: {
      sku: ["SKU", "seller-sku"],
      name: ["Input Item Name", "item-name", "Product Title", "Product name"],
      price: ["Current Price", "Selling Price", "Product Price"],
      mrp: ["MRP", "maximum-retail-price"],
      link: ["Product URL", "URL", "Link"],
    },
  },
  {
    id: "flipkart",
    label: "Flipkart",
    tabNames: ["flipkart", "flipcart"],
    columns: {
      sku: ["SKU", "Seller SKU Id"],
      name: ["Product Title", "Product name", "Input Item Name"],
      price: ["Product Price", "Selling Price", "Your Selling Price", "Current Price"],
      mrp: ["MRP", "MRP of your product"],
      link: ["Product URL", "URL", "Link"],
    },
  },
  {
    id: "myntra",
    label: "Myntra",
    tabNames: ["myntra"],
    columns: {
      sku: ["SKU", "seller sku code", "sku code"],
      name: ["Product Title", "style name", "Product name"],
      price: ["Product Price", "Selling Price", "Current Price"],
      mrp: ["MRP", "mrp"],
      link: ["Product URL", "URL", "Link"],
    },
  },
  {
    id: "blinkit",
    label: "Blinkit",
    tabNames: ["blinkit"],
    columns: {
      // Blinkit currently ships no SKU column — until one appears it cannot be
      // joined. When a future export adds "SKU", it auto-joins like the others.
      sku: ["SKU"],
      name: ["Product name", "Product Name"],
      price: ["Selling price", "Selling Price"],
      mrp: ["MRP"],
      link: ["Product URL", "URL", "Link"],
    },
  },
];

export const MARKETPLACE_BY_ID: Record<MarketplaceId, MarketplaceConfig> =
  Object.fromEntries(MARKETPLACES.map((m) => [m.id, m])) as Record<
    MarketplaceId,
    MarketplaceConfig
  >;
