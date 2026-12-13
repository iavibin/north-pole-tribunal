import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "North Pole Tribunal",
  description:
    "Enter who you're shopping for, their interests, and your budget—three elves will debate gift ideas before Santa picks the best match.",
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
