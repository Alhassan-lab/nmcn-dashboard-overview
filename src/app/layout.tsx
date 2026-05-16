import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NMCN Insights — Council Data Portal",
  description:
    "Internal analytics portal for the Nursing & Midwifery Council of Nigeria (NMCN).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
