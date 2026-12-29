
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aaron Ntim-Gyakari | Cloud & DevOps Engineering",
  description: "Cloud infrastructure, automation and software engineering portfolio."
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
