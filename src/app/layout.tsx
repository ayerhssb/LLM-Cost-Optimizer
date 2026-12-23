import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TokenTrim by Meterline — Stop Overpaying for LLM APIs",
    template: "%s | TokenTrim by Meterline",
  },
  description:
    "Free LLM cost analyzer for engineering teams. Calculate exact savings from model downgrades, prompt caching, batch processing, and intelligent routing.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col font-sans">{children}</body>
    </html>
  );
}
