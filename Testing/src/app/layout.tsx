import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BugFree QA | We help startups ship bug-free apps",
  description: "Professional QA consultancy for startups and SaaS. Structured testing and automation to catch issues before your users do.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
