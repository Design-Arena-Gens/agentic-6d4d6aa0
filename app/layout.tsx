import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Digital Library - 500 Books with Multilingual Voice AI",
  description: "Browse, chat, and interact with 500 books using AI voice agent in multiple languages",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
