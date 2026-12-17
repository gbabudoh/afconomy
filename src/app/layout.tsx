import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Afconomy — Africa's Financial Intelligence Platform",
    template: "%s | Afconomy",
  },
  description:
    "Live markets, financial TV, economic data, currencies and community for Africa. The Bloomberg of Africa.",
  keywords: [
    "Africa finance", "African stock markets", "African currencies",
    "African economy", "financial news Africa", "Bloomberg Africa",
    "NGX", "JSE", "EGX", "NSE Kenya", "African business",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png", sizes: "32x32" }],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Afconomy",
    title: "Afconomy — Africa's Financial Intelligence Platform",
    description: "Live markets, financial TV, economic data, currencies and community for Africa.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Afconomy",
    description: "Africa's Financial Intelligence Platform",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f08080",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-surface-50 text-ink-900 antialiased">
        {children}
      </body>
    </html>
  );
}
