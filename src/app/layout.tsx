import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "North Pole Tribunal | Santa's Workshop Gift Finder",
  description:
    "Convene Eitri, Algrim, and Malekith before Santa Claus to debate and crown the ultimate personalized gift within your budget.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-amber-400/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
