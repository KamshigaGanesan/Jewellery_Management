import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WishlistProvider } from "@/components/providers/WishlistProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ScrollRevealProvider } from "@/components/providers/ScrollRevealProvider";
import { LuxuryCursorGlow } from "@/components/ui/LuxuryCursorGlow";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { BackToTop } from "@/components/ui/BackToTop";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { LuxuryLoader } from "@/components/ui/LuxuryLoader";
import { SHOP } from "@/lib/constants";

export const metadata: Metadata = {
  title: {
    default: `${SHOP.name} | Tamil Gold Jewelry — Jaffna`,
    template: `%s | ${SHOP.name}`,
  },
  description:
    "Traditional Tamil gold jewelry in Chavakachcheri, Jaffna. Temple jewelry, thali, jimikki, bridal sets & daily gold at Indiran Jewellers.",
  keywords: [
    "Tamil jewelry",
    "Jaffna jewellers",
    "gold jewelry Jaffna",
    "Chavakachcheri",
    "temple jewelry",
    "thali chain",
    "bridal gold",
    "Indiran Jewellers",
  ],
  openGraph: {
    type: "website",
    locale: "ta_LK",
    siteName: SHOP.name,
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ta"
      suppressHydrationWarning
      className="light"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Noto+Sans+Tamil:wght@400;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans text-[var(--color-text)] relative">
        <ThemeProvider>
          <WishlistProvider>
            <ScrollRevealProvider>
              <ScrollProgress />
              <LuxuryLoader />
              <Header />
              <main className="relative min-h-screen overflow-x-hidden">{children}</main>
              <Footer />
              <BackToTop />
              <FloatingWhatsApp />
              <LuxuryCursorGlow />
            </ScrollRevealProvider>
          </WishlistProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

