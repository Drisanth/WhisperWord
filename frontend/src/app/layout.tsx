import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SocketProvider } from "@/lib/socket/SocketProvider";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WhisperWord",
  description: "The social deduction game of deception",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark overflow-x-hidden">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-black text-slate-50 antialiased selection:bg-indigo-500/30 overflow-x-hidden`}>
        <SocketProvider>
          {children}
        </SocketProvider>
        <Analytics />
      </body>
    </html>
  );
}
