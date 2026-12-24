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
  metadataBase: new URL("https://school-erp-topaz-five.vercel.app"),
  title: "School ERP, Parent Communication & Automation Software",
  description: "Admissions, fees, attendance and WhatsApp automation for schools.",
  openGraph: {
    title: "School ERP, Parent Communication & Automation Software",
    description: "Admissions, fees, attendance and WhatsApp automation for schools.",
    url: "/",
    siteName: "UnityWebWorks School ERP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "School ERP, Parent Communication & Automation Software",
    description: "Admissions, fees, attendance and WhatsApp automation for schools.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
