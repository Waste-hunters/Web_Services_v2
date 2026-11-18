import type { Metadata } from "next";
import "./globals.css";
import { AdminProviders } from "@/providers/AdminProviders";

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
      className="h-full antialiased"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{ fontFamily: "'Outfit', sans-serif" }}
        className="h-full bg-[var(--background)] font-sans text-[var(--foreground)]"
      >
        <AdminProviders>{children}</AdminProviders>
      </body>
    </html>
  );
}
