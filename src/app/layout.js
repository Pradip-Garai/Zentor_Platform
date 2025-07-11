import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./a4-resume.css";
import "./print.css";
import Header from "@/components/header";
import { ThemeProvider } from "next-themes";
import { DotBackground } from "@/components/ui/DotBackground";
import { Toaster } from "@/components/ui/sonner";
import { FadeInContent } from "@/components/ui/animation-elements";
import { AuthContextProvider } from "@/context/AuthContext";
import { FooterWrapper } from "@/components/ui/footer-wrapper";
import { BackButton } from "@/components/ui/back-button";
import { NavigationDebugger } from "@/components/ui/navigation-debugger";
import { Analytics } from "@vercel/analytics/react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport = {
  width: "device-width",
  initialScale: 1.0,
  maximumScale: 1.0,
  userScalable: false,
};

export const metadata = {
  title: "Zentor",
  description: "A calm and focused guide on your journey to success",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/mobile-gap-fix.css" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col w-full bg-gradient-to-b from-background to-background/90`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AuthContextProvider>
            {/* Navigation debugger */}
            <NavigationDebugger />
            {/* Background elements */}
            <div className="fixed inset-0 -z-10">
              <DotBackground className="opacity-50" />
              <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl"></div>
            </div>
            {/* Toast notifications */}
            <Toaster position="top-right" />
            {/* Header */}
            <Header />
            {/* Back button */}
            <BackButton />
            {/* Main content */}{" "}
            <main className="relative z-10 flex-1 w-full max-w-[100vw] overflow-x-hidden p-0">
              <div className="mx-auto w-full">{children}</div>
            </main>
            {/* Footer */}
            <FooterWrapper />{" "}
            {/* Emergency reset script for loading portal and layout issues - hydration safe version */}{" "}
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  // Only run script after hydration is complete
                  if (window.requestIdleCallback) {
                    window.requestIdleCallback(function() {
                      // Load both scripts
                      var scripts = ['/zentor-hydration-safe.js', '/mobile-gap-fix.js'];
                      scripts.forEach(function(src) {
                        var script = document.createElement('script');
                        script.src = src;
                        script.async = true;
                        document.body.appendChild(script);
                      });
                    });
                  } else {
                    window.addEventListener('load', function() {
                      setTimeout(function() {
                        // Load both scripts
                        var scripts = ['/zentor-hydration-safe.js', '/mobile-gap-fix.js'];
                        scripts.forEach(function(src) {
                          var script = document.createElement('script');
                          script.src = src;
                          script.async = true;
                          document.body.appendChild(script);
                        });
                      }, 200);
                    });
                  }
                `,
              }}
            />
          </AuthContextProvider>
        </ThemeProvider>
        <Analytics 
          mode="production" 
          debug={false}
        />
      </body>
    </html>
  );
}
