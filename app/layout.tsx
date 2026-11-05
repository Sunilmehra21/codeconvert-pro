import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CodeConvert Pro — Local AI Code Converter & JS Deobfuscator",
  description:
    "Self-hosted, unlimited AI code converter and JavaScript deobfuscator. Bring your own API key. Runs fully on your machine.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${inter.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
