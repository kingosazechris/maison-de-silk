import type { Metadata } from "next";
import "./globals.css";
import { AdminNavbar } from "@/components/admin/AdminNavbar";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/ui/sonner";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";

export const metadata: Metadata = {
  title: {
    default: "Maison de Silk | Luxury Silk Products - Where Comfort Meets Couture",
    template: "%s | Maison de Silk"
  },
  description: "Discover premium luxury silk products at Maison de Silk. Shop our collection of elegant silk scarves, pillowcases, and accessories. Experience pure mulberry silk quality with hypoallergenic, temperature-regulating comfort.",
  keywords: ["silk products", "luxury silk", "silk scarves", "silk pillowcases", "mulberry silk", "silk accessories", "premium silk", "Maison de Silk"],
  authors: [{ name: "Maison de Silk" }],
  creator: "Maison de Silk",
  publisher: "Maison de Silk",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://maisondesilk.com'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Maison de Silk',
    title: 'Maison de Silk | Luxury Silk Products',
    description: 'Discover premium luxury silk products. Shop elegant silk scarves, pillowcases, and accessories made from pure mulberry silk.',
    images: [
      {
        url: 'https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/IMG-20250724-WA0022-1762359966927.jpg',
        width: 1200,
        height: 630,
        alt: 'Maison de Silk - Luxury Silk Products',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Maison de Silk | Luxury Silk Products',
    description: 'Discover premium luxury silk products. Shop elegant silk scarves, pillowcases, and accessories.',
    images: ['https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/IMG-20250724-WA0022-1762359966927.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#8b7355" />
      </head>
      <body
        className="antialiased font-sans"
        suppressHydrationWarning
      >
        <GoogleAnalytics />
        <SiteHeader />
        <main className="min-h-screen">{children}</main>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}