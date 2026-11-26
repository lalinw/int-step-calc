import type { Metadata } from "next";
import { Noto_Sans_Thai, Plus_Jakarta_Sans } from "next/font/google";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
// globals.css declares the CSS layer order, so it must load before Mantine's layered styles.
import "./globals.css";
import "@mantine/core/styles.layer.css";
import { Providers } from "@/components/Providers";
import { STORAGE_KEYS } from "@/lib/storage";

// Self-hosted at build time by next/font; the theme reads it through this CSS variable.
const appFont = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-app" });
// Plus Jakarta Sans has no Thai letters, so Thai text falls through to this font.
const thaiFont = Noto_Sans_Thai({ subsets: ["thai"], variable: "--font-thai" });

export const metadata: Metadata = {
  title: "Step Interest Calculator",
  description: "Flat and tiered interest calculator",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${appFont.variable} ${thaiFont.variable}`} {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" localStorageKey={STORAGE_KEYS.colorScheme} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
