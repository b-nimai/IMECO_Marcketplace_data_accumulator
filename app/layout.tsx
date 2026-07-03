import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "imeco · Price Accumulator",
  description:
    "Combine Amazon, Flipkart, Myntra & Blinkit prices into one SKU-level view.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
