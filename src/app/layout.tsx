import type { Metadata, Viewport } from "next";
import {
  Outfit,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import "./globals.css";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { NavigationProgressProvider } from "@/components/NavigationProgress";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://atlasair-morocco.netlify.app",
  ),
  title: "AtlasAir Morocco — Weather & Air Quality Intelligence",
  description:
    "Real-time Moroccan weather telemetry, WHO air quality monitoring, Saharan dust & UV insights, interactive forecasts, and AI environmental advisories across Morocco.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "AtlasAir Morocco — Weather & Air Quality Intelligence",
    description:
      "Live weather, WHO air quality benchmarking, and AI environmental advisories for Casablanca, Rabat, Marrakech, Tangier, Fes, Agadir, and every Moroccan city.",
    images: ["/images/scenes/atlas-day.jpg"],
    type: "website",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AtlasAir MA",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F7F9" },
    { media: "(prefers-color-scheme: dark)", color: "#071220" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${ibmArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen font-sans atmospheric-bg selection:bg-sky-500/25">
        <PreferencesProvider>
          <NavigationProgressProvider>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
                {children}
              </main>
              <Footer />
            </div>
          </NavigationProgressProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
