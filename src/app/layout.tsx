import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FreteBox",
  description: "Sistema de simulação e gestão de fretes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full bg-white text-slate-100">{children}</body>
    </html>
  );
}
