import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import { ThemeProvider } from "next-themes";
import { DotBackground } from "@/components/ui/DotBackground";
import Image from "next/image";
import Link from "next/link";
import { Toaster } from "@/components/ui/sonner";
import { FadeInContent } from "@/components/ui/animation-elements";
import { AuthContextProvider } from "@/context/AuthContext";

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
  const socialLinks = [
    { icon: "github", href: "#", label: "GitHub" },
    { icon: "twitter", href: "#", label: "Twitter" },
    { icon: "linkedin", href: "#", label: "LinkedIn" },
    { icon: "instagram", href: "#", label: "Instagram" },
  ];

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
          {/* Add AuthContextProvider to wrap the entire app */}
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
            <main className="relative z-10 flex-1 mt-20 w-full">
              {children}
            </main>

            {/* Footer */}            
            <footer className="relative z-10 border-t border-gray-800 bg-black/90 backdrop-blur-xl">
              <div className="container mx-auto px-4 -mt-4">                <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-center items-center py-8">
                  {/* Logo and description */}
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4">
                      <Image src="/zentor2.svg" alt="Zentor Logo" width={120} height={120} />
                    </div>
                    <p className="text-sm text-gray-300 max-w-xl mx-auto">
                      A calm and focused guide on your journey to success. <br /> We help you navigate the complex world of tech learning and career growth.
                    </p>
                  </div>
                </div>
              </div>

                {/* Bottom section with copyright only */}
                <div className="border-t border-gray-800">
                  <div className="max-w-7xl mx-auto py-6 flex justify-center">
                    <p className="text-sm text-gray-400 text-center">
                      © {new Date().getFullYear()} Zentor. Made with ❤️ by the Zentor Team.
                    </p>
                  </div>
                </div>
              </div>            </footer>
            
            {/* Emergency reset script for loading portal issues */}
            <script src="/reset-loading.js" async></script>
          </AuthContextProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
