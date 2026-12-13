import type { Metadata } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  weight: ["400", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["500"],
});

export const metadata: Metadata = {
  title: "Gustavo Zuckert - Fullstack Developer",
  description: "Portfólio de Gustavo Zuckert, com o meu quarto em 3D",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <body className={`${hanken.variable} ${jetbrains.variable} overflow-x-hidden font-sans`}>{children}</body>
    </html>
  );
}
