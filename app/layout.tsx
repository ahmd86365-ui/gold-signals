import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { LOCALE_STORAGE_KEY } from "@/lib/i18n/locale";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansArabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
});

export const metadata: Metadata = {
  title: "GOLD.SIGNALS — XAUUSD Market Intelligence",
  description:
    "A demo XAUUSD market-intelligence dashboard using simulated data. Educational and analytical purposes only — not financial advice.",
};

/**
 * Runs before hydration and sets dir/lang from localStorage synchronously,
 * so a returning Arabic user never sees a flash of the English/LTR layout.
 * lib/i18n/LocaleProvider.tsx does the same on the React side (its initial
 * state is read the same way) and keeps things in sync after that.
 */
const ANTI_FLASH_SCRIPT = `
(function () {
  try {
    var locale = window.localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)});
    if (locale === "ar") {
      document.documentElement.lang = "ar";
      document.documentElement.dir = "rtl";
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansArabic.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: ANTI_FLASH_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-surface-0 text-text-primary" suppressHydrationWarning>
        <LocaleProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileNavigation />
        </LocaleProvider>
      </body>
    </html>
  );
}
