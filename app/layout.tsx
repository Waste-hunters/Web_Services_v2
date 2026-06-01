import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wastrica | Waste Intelligence Platform",
  description:
    "AI-powered waste identification, compliance reporting, and waste marketplace for businesses in Rwanda and East Africa.",
  icons: {
    icon: "/logo_main.png",
  },
  openGraph: {
    title: "Wastrica  Waste Intelligence Platform",
    description: "Know your waste, grow your value.",
    siteName: "Wastrica",
  },
  twitter: {
    title: "Wastrica",
    description: "AI-powered waste intelligence for businesses.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="h-full">{children}</body>
    </html>
  );
}
