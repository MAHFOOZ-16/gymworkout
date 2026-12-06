import type { Metadata } from "next";
import { Bebas_Neue, Space_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import SideRays from "@/components/SideRays";

const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
});

export const metadata: Metadata = {
  title: "FitOS",
  description: "Personal cardio training and progress tracker",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bebas.variable} ${spaceMono.variable}`}>
      <body>
        <div className="app-rays-backdrop" aria-hidden="true">
          <SideRays
            speed={1.35}
            rayColor1="#EAB308"
            rayColor2="#96c8ff"
            intensity={2.65}
            spread={1.7}
            origin="top-right"
            tilt={0}
            saturation={1.15}
            blend={0.58}
            falloff={1.85}
            opacity={0.9}
          />
        </div>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
