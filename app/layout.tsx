import type { Metadata } from "next";
import { Archivo, Bodoni_Moda } from "next/font/google";
import "./globals.css";

const display = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-display",
  style: ["normal", "italic"],
});

const body = Archivo({
  subsets: ["latin"],
  variable: "--font-body",
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: {
    default: "Baroque Works - The Secret Criminal Organization",
    template: "%s | Baroque Works",
  },
  description:
    "Explore the agents of Baroque Works and the Straw Hat Pirates from the world of One Piece.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable}`}>
      <body>
        <a
          href="#main-content"
          className="skip"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
