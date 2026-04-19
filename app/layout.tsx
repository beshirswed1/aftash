import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
config.autoAddCss = false;

import Header from "./components/Header";
import Footer from "./components/Footer";
import StoreProvider from "./StoreProvider";

const cairo = Cairo({
  subsets: ["arabic"],
  variable: "--font-arabic",
  weight: ["300", "400", "600", "700", "900"],
});

export const metadata: Metadata = {
  title: "الافتش | منصة كرة القدم الأولى",
  description: "بث مباشر، إحصائيات، تحليلات تكتيكية وأخبار تفصيلية لكل ما يتعلق بكرة القدم.",
  keywords: "كرة القدم, بث مباشر, إحصائيات, تحليلات, دوريات, لاعبين, الافتش",
  openGraph: {
    title: "الافتش | منصة كرة القدم الأولى",
    description: "بث مباشر، إحصائيات، تحليلات تكتيكية وأخبار تفصيلية لكل ما يتعلق بكرة القدم.",
    type: "website",
    locale: "ar_SA",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-900 text-slate-50 selection:bg-emerald-500/30 selection:text-emerald-100" style={{ fontFamily: "var(--font-arabic), sans-serif" }}>
        <StoreProvider>
          <Header />
          <main className="flex-1 pt-[80px]">
            {children}
          </main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
