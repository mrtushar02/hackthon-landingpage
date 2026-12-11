import type { Metadata } from "next";
import { Archivo, Rajdhani, Dancing_Script, Inter, Geist_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
});

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dancing = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "INNOVATEX 6.0 — The Next Frontier | Odisha x Next-Gen Gaming",
  description:
    "INNOVATEX 6.0 — an immersive open-world hackathon experience. Explore the world of Odisha, drive the Coastal GT, and register for the next frontier of innovation at GIET.",
  keywords: [
    "INNOVATEX",
    "hackathon",
    "Odisha",
    "GIET",
    "open world",
    "three.js",
    "webgl game",
  ],
  icons: {
    icon: "/brand/innovatex-logo.png",
  },
  openGraph: {
    title: "INNOVATEX 6.0 — THE NEXT FRONTIER",
    description:
      "An interactive journey through the world of Odisha, leading to a celebration of innovation at GIET.",
    siteName: "INNOVATEX 6.0",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="dark"
      style={{ position: "relative" }}
    >
      <body
        className={`${inter.variable} ${archivo.variable} ${rajdhani.variable} ${dancing.variable} ${geistMono.variable} ${manrope.variable} font-sans antialiased text-ivory`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
