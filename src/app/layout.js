import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import Header from "@/components/header";
import { ThemeProvider } from "next-themes";
import { neobrutalism } from "@clerk/themes";
import { DotBackground } from "@/components/ui/DotBackground";
import Image from "next/image";
import Link from "next/link";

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
    <ClerkProvider appearance={{
      baseTheme: neobrutalism,
      signIn: {
          baseTheme: neobrutalism,
      }
    }}>
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <DotBackground />

            <Header>

            </Header>

            <main className="relative z-10 min-h-screen mt-20">
              {children}
            </main>

            <footer className="relative border-t border-gray-200 dark:border-gray-800 bg-background backdrop-blur-xl px-10">
              
              <div className="container mx-auto px-4 py-12 lg:py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-8">
                  <div className="space-y-4">
                    <div className="flex items-center -mt-3"> 
                      <Image src="/zentor2.svg" alt="Zentor Logo" width={100} height={100} className="h-25 w-25 -mb-8 mr-2" />
                    </div>
                    <p className="text-sm text-gray-300">
                      A calm and focused guide on your journey to success. We help you navigate the complex world of tech learning and career growth.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-md text-white">Resources</h3>
                    <ul className="space-y-2">
                      <li><Link href="/roadmap" className="text-sm text-gray-400 hover:text-primary transition-colors">Learning Roadmaps</Link></li>
                      <li><Link href="/resource" className="text-sm text-gray-400 hover:text-primary transition-colors">Free Resources</Link></li>
                      <li><Link href="/domain" className="text-sm text-gray-400 hover:text-primary transition-colors">Tech Domains</Link></li>
                      <li><Link href="/company_list" className="text-sm text-gray-400 hover:text-primary transition-colors">Companies</Link></li>
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-md text-white">Community</h3>
                    <ul className="space-y-2">
                      <li><Link href="/contact" className="text-sm text-gray-400 hover:text-primary transition-colors">Contact Us</Link></li>
                      <li><a href="#" className="text-sm text-gray-400 hover:text-primary transition-colors">Discord Server</a></li>
                      <li><a href="#" className="text-sm text-gray-400 hover:text-primary transition-colors">GitHub</a></li>
                      <li><a href="#" className="text-sm text-gray-400 hover:text-primary transition-colors">Feedback</a></li>
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-md text-white">Stay Updated</h3>
                    <p className="text-sm text-gray-300">Subscribe to our newsletter for the latest updates on tech trends and career resources.</p>
                    <div className="flex gap-2">
                      <input 
                        type="email" 
                        placeholder="Enter your email" 
                        className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-200/40 rounded-md w-full bg-transparent focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                      <button className="bg-primary hover:bg-primary/90 text-black font-medium px-4 py-2 rounded-md text-sm">
                        Subscribe
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-center pt-6 border-t border-gray-200/20">
                  <p className="text-sm text-gray-300">
                    © {new Date().getFullYear()} Zentor. Made with ❤️ by the Zentor Team. All rights reserved.
                  </p>
                  <div className="flex justify-center space-x-6 mt-4">
                    <a href="#" className="text-xs text-gray-400 hover:text-primary transition-colors">Privacy Policy</a>
                    <a href="#" className="text-xs text-gray-400 hover:text-primary transition-colors">Terms of Service</a>
                    <a href="#" className="text-xs text-gray-400 hover:text-primary transition-colors">Cookies</a>
                  </div>
                </div>
              </div>
            </footer>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
