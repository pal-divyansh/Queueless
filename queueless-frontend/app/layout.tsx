import type { Metadata } from "next";
import "./globals.css";
import { ThemeScript } from "@/components/theme-script";
import { Navbar } from "@/components/navbar";
import { ToastProvider } from "@/components/toast-provider";

export const metadata: Metadata = {
  title: "QueueLess — Skip the line, keep your time",
  description:
    "Book virtual tokens for canteens, clinics, salons, banks, and offices. Track your queue position and wait time in real time.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark h-full antialiased" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col bg-bg text-text">
        <Navbar />
        <main className="flex-1">{children}</main>
        <ToastProvider />
      </body>
    </html>
  );
}
