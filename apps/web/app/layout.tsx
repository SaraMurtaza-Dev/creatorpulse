import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const editorialSerif = Newsreader({
  variable: "--font-editorial-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://creatorpulse.ai"),
  title: {
    default: "CreatorPulse AI | AI Influencer Marketing & Recruiting Agent",
    template: "%s | CreatorPulse AI"
  },
  description: "The intelligent AI Agent that automates influencer recruiting, creator discovery, rate negotiation, and campaign management through autonomous outreach.",
  keywords: [
    "CreatorPulse AI",
    "AI Influencer Marketing",
    "Influencer Recruiting Platform",
    "Automated Creator Outreach",
    "AI Marketing Agent",
    "Influencer Discovery Tool",
    "Creator Management Software",
    "TikTok Influencer Search",
    "Instagram Creator Outreach"
  ],
  authors: [{ name: "CreatorPulse AI Team" }],
  creator: "CreatorPulse AI",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://creatorpulse.ai",
    siteName: "CreatorPulse AI",
    title: "CreatorPulse AI | AI Influencer Marketing & Recruiting Agent",
    description: "Scale your influencer program with the world's first autonomous recruiting agent. Discover, vet, and negotiate with creators automatically.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "CreatorPulse AI - Influencer Marketing Automation"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "CreatorPulse AI | AI Influencer Marketing & Recruiting Agent",
    description: "Scale your influencer program with the world's first autonomous recruiting agent. Discover, vet, and negotiate with creators automatically.",
    images: ["/og-image.jpg"],
    creator: "@creatorpulseai"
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
  icons: {
    icon: [
      { url: "/logo/favicon/favicon.ico" },
      { url: "/logo/favicon/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/logo/favicon/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/logo/favicon/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/logo/favicon/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "CreatorPulse AI",
              "applicationCategory": "MarketingApplication",
              "operatingSystem": "Web",
              "url": "https://creatorpulse.ai",
              "logo": "https://creatorpulse.ai/logo/favicon/icon-512.png",
              "description": "AI-powered agent for automated influencer recruiting, discovery, and campaign management.",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD",
                "category": "SaaS"
              },
              "sameAs": [
                "https://twitter.com/creatorpulseai",
                "https://linkedin.com/company/creatorpulseai"
              ],
              "featureList": [
                "AI Influencer Discovery",
                "Automated Outreach Emails",
                "Creator Rate Negotiation",
                "Campaign Performance Tracking",
                "TikTok & Instagram Integration"
              ]
            })
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${editorialSerif.variable} antialiased`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
