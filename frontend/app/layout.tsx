import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "HederaFit",
  description: "Move2Earn 100 % décentralisée sur Hedera – Token FITX"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <ThemeProvider>
          <Navbar />
          <main className="max-w-7xl mx-auto px-4 py-6 pt-24">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
