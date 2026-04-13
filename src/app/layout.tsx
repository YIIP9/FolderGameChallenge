import "~/styles/globals.css";

import { type Metadata } from "next";
import { Bakbak_One, IBM_Plex_Mono, Teko } from "next/font/google";

import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: "Weblinks Please — Folder Game Challenge",
  description:
    "Office desk sim: judge weblinks before anyone opens them. Approve or reject—one mistake can end your shift.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const teko = Teko({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-teko",
});

const bakbakOne = Bakbak_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bakbak-one",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${teko.variable} ${bakbakOne.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-black text-zinc-100 antialiased">
        <TRPCReactProvider>{children}</TRPCReactProvider>
      </body>
    </html>
  );
}
