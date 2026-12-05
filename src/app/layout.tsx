import type { Metadata } from "next";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";

export const metadata: Metadata = {
  icons: {
    icon: "https://mithilabuilder.com/favicon.ico",
  },
  title: {
    default: "Mithila Builder | Admin",
    template: "%s | Mithila Builder Admin",
  },
  description: "Manage Mithila Builder customers, properties and services.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
