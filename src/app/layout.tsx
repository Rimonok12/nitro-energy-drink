import type { Metadata, Viewport } from "next";
import { Outfit, Saira } from "next/font/google";

import { SiteProviders } from "@/components/providers/site-providers";

import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const saira = Saira({
  subsets: ["latin"],
  variable: "--font-saira",
  style: ["normal", "italic"],
  axes: ["wdth"],
  display: "swap",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NITRO — Energy Drink",
    template: "%s · NITRO",
  },
  description:
    "NITRO energy drink. Zero sugar, high intensity and five electric flavours, producing since 2002.",
  keywords: ["Nitro", "energy drink", "zero sugar", "high intensity"],
  openGraph: {
    title: "NITRO — Energy Drink",
    description: "Zero sugar. High intensity. Five electric flavours.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NITRO — Energy Drink",
    description: "Zero sugar. High intensity. Five electric flavours.",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`dark ${outfit.variable} ${saira.variable}`}>
      <body>
        <SiteProviders>{children}</SiteProviders>
      </body>
    </html>
  );
}
