import type { Metadata } from "next";
import { Geist_Mono, Outfit } from "next/font/google";
import "./globals.css";
import { AdminProviders } from "@/providers/AdminProviders";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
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
    title: "Wastrica Waste Intelligence Platform",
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
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${outfit.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className={`${outfit.className} h-full bg-[var(--background)] font-sans text-[var(--foreground)]`}>
        <AdminProviders>{children}</AdminProviders>
      </body>
    </html>
  );
}
