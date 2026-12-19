import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Oficina Postal del Polo Norte",
  description:
    "Envía tu carta navideña al Polo Norte y recibe una postal de respuesta de Santa Claus.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#fffaf2] text-[#1b1412] font-sans selection:bg-[#b80f1e]/15 selection:text-[#7a0c2e]">
        {children}
      </body>
    </html>
  );
}
