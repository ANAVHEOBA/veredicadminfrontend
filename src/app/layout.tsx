import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SuiProvider from "@/providers/SuiProvider";
import AdminAuthProvider from "@/providers/AdminAuthProvider";
import Header from "@/components/layout/Header";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Veredic Admin - Prediction Markets",
  description: "Admin panel for Veredic prediction market platform",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <SuiProvider>
          <AdminAuthProvider>
            <Header />
            {children}
          </AdminAuthProvider>
        </SuiProvider>
      </body>
    </html>
  );
}
