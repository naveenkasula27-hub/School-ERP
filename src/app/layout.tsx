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
  title: "Cloud-Based School ERP, Parent Communication & Automation Software",
  description: "Cloud-based school ERP: admissions, fees, attendance, exams and WhatsApp automation, from any device.",
  openGraph: {
    title: "Cloud-Based School ERP, Parent Communication & Automation Software",
    description: "Cloud-based school ERP: admissions, fees, attendance, exams and WhatsApp automation, from any device.",
    url: "/",
    siteName: "UnityWebWorks School ERP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cloud-Based School ERP, Parent Communication & Automation Software",
    description: "Cloud-based school ERP: admissions, fees, attendance, exams and WhatsApp automation, from any device.",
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
