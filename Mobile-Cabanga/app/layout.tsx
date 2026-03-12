import type { Metadata } from "next";
import { ReactNode } from "react";

import { AuthBootstrap } from "@/components/AuthBootstrap";
import { ThemeController } from "@/components/ThemeController";

import "./globals.css";

export const metadata: Metadata = {
  title: "Cabanga Web",
  description: "Version web Next.js de l'application Cabanga.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <ThemeController />
        <AuthBootstrap />
        {children}
      </body>
    </html>
  );
}
