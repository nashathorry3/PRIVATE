import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import { brand } from "@/lib/content";

export const metadata: Metadata = {
  title: `${brand.name} – ${brand.tagline}`,
  description: brand.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
