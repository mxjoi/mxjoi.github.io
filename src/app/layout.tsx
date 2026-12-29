import type { Metadata, Viewport } from "next";
import { Figtree, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { identity } from "@/content/profile";
import { themeColors, themeScript } from "@/lib/theme";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
// Only for the characters that draw the portrait and the pointer trail.
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

const title = `${identity.name}, ${identity.title}`;
const description = identity.intro;

export const metadata: Metadata = {
  metadataBase: new URL("https://mxjoi.github.io"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "profile", url: "/", title, description },
};

export const viewport: Viewport = { themeColor: themeColors.dark, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-theme="dark"
      suppressHydrationWarning
      className={`${figtree.variable} ${jetbrains.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <noscript>
          <style>{`[data-untyped]{opacity:1}[data-tracker]{display:none}[data-card]{animation:none!important;opacity:1!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
