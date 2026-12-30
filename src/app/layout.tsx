import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import Navbar from "@/components/Navbar";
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
  title: "DummyJSON Auth | FE Intern Tuần 1",
  description:
    "Dự án thực hành Next.js App Router kết nối DummyJSON Auth API (Login, Profile, Auto Refresh Token).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <Suspense
          fallback={
            <header className="h-[53px] border-b border-slate-200 bg-white" />
          }
        >
          <Navbar />
        </Suspense>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
          FE Intern Tuần 1 • Next.js App Router + TypeScript + Tailwind CSS +
          DummyJSON Auth API
        </footer>
      </body>
    </html>
  );
}
