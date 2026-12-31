import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
});

export const metadata: Metadata = {
  title: "Sổ chi tiêu",
  description: "Ghi và theo dõi chi tiêu cá nhân",
  appleWebApp: { capable: true, title: "Sổ chi tiêu" },
};

export const viewport: Viewport = { themeColor: "#f3f5f2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="bg-canvas font-sans text-ink">{children}</body>
    </html>
  );
}
