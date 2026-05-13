import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Voyager — AI travel planning",
  description: "Type your dream trip. We build the whole package, videos and all.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
