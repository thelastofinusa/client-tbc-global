import type { Metadata, Viewport } from "next";
import "./globals.css";

import { assetPath } from "keltra";
import { ThemeProvider } from "~/components/providers/theme";
import { PwaSplash } from "~/components/pwa/pwa-splash";
import { SkipLink } from "~/components/shared/skip-link";
import { siteConfig } from "~/config/site.config";
import { fontVariables } from "~/lib/fonts";

export const metadata: Metadata = {
  title: {
    default: siteConfig.title,
    template: `%s – ${siteConfig.slogan}`,
  },
  description: siteConfig.description,
  manifest: "/manifest.webmanifest",
  metadataBase: new URL(siteConfig.url as string),
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
  generator: "Next.js",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.title,
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    images: [
      {
        url: assetPath("/opengraph.webp"),
        width: 1200,
        height: 630,
        alt: siteConfig.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [assetPath("/opengraph.webp")],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      {
        url: assetPath("/icons/favicon-32x32.png"),
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: assetPath("/icons/icon-192x192.png"),
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: assetPath("/icons/icon-512x512.png"),
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: assetPath("/icons/apple-touch-icon.png"),
        sizes: "180x180",
        type: "image/png",
      },
    ],
    other: [
      {
        rel: "mask-icon",
        url: assetPath("/icons/favicon-32x32.png"),
        color: "#a42024",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: siteConfig.slogan,
    statusBarStyle: "default",
    startupImage: [
      {
        url: assetPath("/splash/apple-splash-1320x2868.png"),
        media:
          "(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3)",
      },
      {
        url: assetPath("/splash/apple-splash-1206x2622.png"),
        media:
          "(device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3)",
      },
      {
        url: assetPath("/splash/apple-splash-1179x2556.png"),
        media:
          "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)",
      },
      {
        url: assetPath("/splash/apple-splash-1170x2532.png"),
        media:
          "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#9d503f" },
    { media: "(prefers-color-scheme: dark)", color: "#d06846" },
  ],
};

export default function RootLayout(props: Readonly<LayoutProps<"/">>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={fontVariables("h-full antialiased bg-background")}
    >
      <body className="flex min-h-full flex-col">
        <SkipLink />
        <ThemeProvider>
          <PwaSplash
            name={siteConfig.slogan}
            logoSrc={assetPath("/icons/icon-512x512.png")}
          />
          {props.children}
        </ThemeProvider>
      </body>
    </html>
  );
}
