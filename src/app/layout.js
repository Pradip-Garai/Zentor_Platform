import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import { ThemeProvider } from "next-themes";
import { DotBackground } from "@/components/ui/DotBackground";
import { Toaster } from "@/components/ui/sonner";
import { FadeInContent } from "@/components/ui/animation-elements";
import { AuthContextProvider } from "@/context/AuthContext";
import { FooterWrapper } from "@/components/ui/footer-wrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Zentor",
  description: "A calm and focused guide on your journey to success",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col bg-gradient-to-b from-background to-background/90`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AuthContextProvider>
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

            {/* Main content */}
            <main className="relative z-10 flex-1 w-full">
              {children}
            </main>

            {/* Footer */}
            <FooterWrapper />
            
            {/* Emergency reset script for loading portal issues */}
            <script src="/reset-loading.js" async></script>
          </AuthContextProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
