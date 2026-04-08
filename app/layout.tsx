import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Remove Image Background Free Online - Image Background Remover",
  description:
    "Remove background from any image instantly for free. No signup required. Powered by AI. Download transparent PNG in seconds.",
  keywords: "image background remover, remove background, background eraser, transparent background, free",
  openGraph: {
    title: "Remove Image Background Free Online",
    description: "Remove background from any image instantly for free. Powered by AI.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={geist.className}>{children}</body>
    </html>
  );
}
