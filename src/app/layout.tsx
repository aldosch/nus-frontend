import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "nus agent",
  description: "Chat with the nus agent.",
};

// Follow the system color scheme. Sets the `.dark` class before paint (so the
// shadcn `dark:` variants apply with no flash) and keeps it in sync if the OS
// preference changes while the page is open.
const themeScript = `(function(){try{var mq=window.matchMedia('(prefers-color-scheme: dark)');var set=function(){document.documentElement.classList.toggle('dark',mq.matches);};set();mq.addEventListener('change',set);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "font-sans antialiased",
        GeistSans.variable,
        GeistMono.variable,
      )}
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: inline theme script prevents a flash of incorrect theme before hydration */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
