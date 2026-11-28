import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Impalas",
  description: "Impalas — your shared game library",
  icons: { icon: "/impalas-logo.webp" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
