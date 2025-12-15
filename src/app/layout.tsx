import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { AdminAuthProvider } from "@/contexts/AdminAuthContext"; 

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ["latin"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "TenderNex - Tender Information Platform",
  description: "Discover and track Malaysian government and corporate tenders in real-time from multiple verified sources. Never miss an opportunity.",
  keywords: "tender, government tender, Malaysia, procurement, business opportunities, tender portal",
  authors: [{ name: "TenderNex" }],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_MY",
    url: "https://tender-nex.com",
    siteName: "TenderNex",
    title: "TenderNex - Tender Information Platform",
    description: "Discover and track Malaysian government and corporate tenders in real-time from multiple verified sources. Never miss an opportunity.",
    images: [
      {
        url: "/logo-transparent.png",
        width: 1200,
        height: 630,
        alt: "TenderNex Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TenderNex - Tender Information Platform",
    description: "Discover and track Malaysian government and corporate tenders in real-time from multiple verified sources. Never miss an opportunity.",
    images: ["/logo-transparent.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#2563eb" />
      </head>
      <body className={poppins.className}>
        <AuthProvider>
          <AdminAuthProvider>
            {children}
          </AdminAuthProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
