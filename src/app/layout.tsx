import type { Metadata, Viewport } from "next";
import { Inter, Geist, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Praveen Kumar Kuntolla — Personal Introduction",
  description:
    "A private, personal introduction to Praveen Kumar Kuntolla — his roots, life, family, and journey.",
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#F8F9FB",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geist.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F8F9FB] text-[#111111] selection:bg-[#0071E3]/15 selection:text-[#111111]">
        {children}
      </body>
    </html>
  );
}
