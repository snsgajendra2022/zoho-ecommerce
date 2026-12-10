import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { getServerSession } from "next-auth/next";
import dynamic from "next/dynamic";
import SessionProvider from "@/utils/SessionProvider";
import Providers from "@/Providers";
import SessionTimeoutWrapper from "@/components/SessionTimeoutWrapper";
import ThemeApplier from "@/components/ThemeApplier";

const Header = dynamic(() => import("@/components/Header"), { ssr: true });
const Footer = dynamic(() => import("@/components/Footer"), { ssr: true });

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Zoho Ecommerce",
  description: "Multi-seller online stores powered by Zoho Ecommerce.",
  openGraph: {
    title: "Zoho Ecommerce",
    description: "Multi-seller online stores powered by Zoho Ecommerce.",
    type: "website",
  },
};

import { authOptions } from "@/lib/auth";
import StoreAccountRoute from "@/components/StoreAccountRoute";
import WhatsAppChatButton from "@/components/WhatsAppChatButton";
import OmHostBridgeClient from "@/components/OmHostBridgeClient";
import { StoreRootProvider } from "@/context/StoreContext";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let session = null;
  try {
    session = await getServerSession(authOptions);
  } catch (e) {
    session = null;
  }
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className={`${inter.variable} ${outfit.variable}`}>
      <body suppressHydrationWarning className={`${inter.className} antialiased`}>
        <SessionProvider session={session}>
          <StoreRootProvider>
            <ThemeApplier />
            <StoreAccountRoute />
            <WhatsAppChatButton />
            <OmHostBridgeClient />
            <SessionTimeoutWrapper />
            <Header />
            <Providers>
              <main className="min-h-screen w-full">
                {children}
              </main>
            </Providers>
            <Footer />
          </StoreRootProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
