import type { Metadata } from "next";
import { Inter, Tektur } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

/* Platform typeface — used everywhere inside the app */
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

/* Display typeface — landing page only */
const tektur = Tektur({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "MZ Academy",
  description: "A national-grade education platform for professional learning",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning covers attributes injected into <html>/<body>
    // by browser extensions before React hydrates — the documented Next.js fix.
    <html
      lang="en"
      className={`${inter.variable} ${tektur.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
