import "./globals.css";
import { ReactNode } from "react";

export const metadata = { title: "Editable Chat Demo" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-neutral-100 antialiased">
        <div className="max-w-6xl mx-auto p-4 md:p-8">{children}</div>
      </body>
    </html>
  );
}
