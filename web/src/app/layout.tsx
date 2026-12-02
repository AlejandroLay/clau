import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const cabinet = localFont({
  src: "./fonts/CabinetGrotesk-Extrabold.woff2",
  weight: "800",
  variable: "--font-cabinet",
  display: "swap",
});

const satoshi = localFont({
  src: [
    { path: "./fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Clau · Tu próximo piso, antes que nadie",
    template: "%s · Clau",
  },
  description:
    "Clau vigila Idealista, Fotocasa, Habitaclia y pisos.com por ti, mide cada anuncio contra lo que pides y solo te avisa cuando un piso encaja contigo.",
  applicationName: "Clau",
};

export const viewport: Viewport = {
  themeColor: "#0F5A48",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${cabinet.variable} ${satoshi.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
