import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "WebBuilder Arena - Compare AI Website Builders",
  description: "Vote and compare AI-powered website builders like Bolt, Lovable, v0, and more. See which tools create the best websites.",
  keywords: "AI website builder, compare website builders, bolt.new, lovable, v0, cursor, webflow, framer",
  authors: [{ name: "WebBuilder Arena" }],
  openGraph: {
    title: "WebBuilder Arena - Compare AI Website Builders",
    description: "Vote and compare AI-powered website builders. See which tools create the best websites.",
    type: "website",
    locale: "en_US",
    siteName: "WebBuilder Arena",
  },
  twitter: {
    card: "summary_large_image",
    title: "WebBuilder Arena - Compare AI Website Builders",
    description: "Vote and compare AI-powered website builders. See which tools create the best websites.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body
        className={`${inter.className} antialiased bg-gray-50 text-gray-900 min-h-full`}
      >
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
          {children}
        </div>
      </body>
    </html>
  );
}
