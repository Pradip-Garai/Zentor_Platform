import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import Header from "@/components/header";
import { ThemeProvider } from "next-themes";
import { neobrutalism } from "@clerk/themes";
import { DotBackground } from "@/components/ui/DotBackground";
import Image from "next/image";
import Link from "next/link";
import { Toaster } from "@/components/ui/sonner";
import { FadeInContent } from "@/components/ui/animation-elements";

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
    <ClerkProvider appearance={{
      baseTheme: neobrutalism,
      signIn: {
          baseTheme: neobrutalism,
      }
    }}>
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
            <footer className="relative z-10 border-t border-gray-800 bg-black/80 backdrop-blur-xl">
              <div className="container mx-auto px-4 py-12 lg:py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 mb-8">
                  {/* Logo and description */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="flex items-center"> 
                      <Image src="/zentor2.svg" alt="Zentor Logo" width={120} height={120} className="mr-2" />
                    </div>
                    <p className="text-sm text-gray-300 mt-4">
                      A calm and focused guide on your journey to success. We help you navigate the complex world of tech learning and career growth.
                    </p>
                    
                    {/* Social Media Links */}
                    <div className="flex space-x-4 mt-6">
                      {socialLinks.map((social) => (
                        <a 
                          key={social.icon}
                          href={social.href}
                          aria-label={social.label}
                          className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-800 hover:bg-primary/20 text-gray-300 hover:text-primary transition-all"
                        >
                          <span className="sr-only">{social.label}</span>
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            {social.icon === "github" && <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />}
                            {social.icon === "twitter" && <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />}
                            {social.icon === "linkedin" && <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z" />}
                            {social.icon === "instagram" && <path d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.153-1.772 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" />}
                          </svg>
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Resources */}
                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="font-semibold text-lg text-white">Resources</h3>
                    <ul className="space-y-3">
                      <li><Link href="/roadmap" className="text-sm text-gray-400 hover:text-primary transition-colors">Learning Roadmaps</Link></li>
                      <li><Link href="/resource" className="text-sm text-gray-400 hover:text-primary transition-colors">Free Resources</Link></li>
                      <li><Link href="/domain" className="text-sm text-gray-400 hover:text-primary transition-colors">Tech Domains</Link></li>
                      <li><Link href="/company_list" className="text-sm text-gray-400 hover:text-primary transition-colors">Companies</Link></li>
                    </ul>
                  </div>

                  {/* Community */}
                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="font-semibold text-lg text-white">Community</h3>
                    <ul className="space-y-3">
                      <li><Link href="/contact" className="text-sm text-gray-400 hover:text-primary transition-colors">Contact Us</Link></li>
                      <li><a href="#" className="text-sm text-gray-400 hover:text-primary transition-colors">Discord Server</a></li>
                      <li><a href="#" className="text-sm text-gray-400 hover:text-primary transition-colors">GitHub</a></li>
                      <li><a href="#" className="text-sm text-gray-400 hover:text-primary transition-colors">Feedback</a></li>
                    </ul>
                  </div>

                  {/* Newsletter */}
                  <div className="lg:col-span-4 space-y-4">
                    <h3 className="font-semibold text-lg text-white">Stay Updated</h3>
                    <p className="text-sm text-gray-300">Subscribe to our newsletter for the latest updates on tech trends and career resources.</p>
                    <form className="mt-4">
                      <div className="flex gap-2">
                        <input 
                          type="email" 
                          placeholder="Enter your email" 
                          className="px-3 py-2 text-sm border border-gray-800 rounded-md w-full bg-gray-900/50 focus:outline-none focus:ring-2 focus:ring-primary/30 text-gray-200 placeholder:text-gray-500"
                        />
                        <button className="bg-primary hover:bg-primary/90 text-black font-medium px-4 py-2 rounded-md text-sm transition-colors">
                          Subscribe
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Bottom section with copyright and links */}
                <div className="pt-8 border-t border-gray-800">
                  <div className="flex flex-col md:flex-row justify-between items-center">
                    <p className="text-sm text-gray-400 mb-4 md:mb-0">
                      © {new Date().getFullYear()} Zentor. Made with ❤️ by the Zentor Team. All rights reserved.
                    </p>
                    <div className="flex space-x-6">
                      <a href="#" className="text-xs text-gray-400 hover:text-primary transition-colors">Privacy Policy</a>
                      <a href="#" className="text-xs text-gray-400 hover:text-primary transition-colors">Terms of Service</a>
                      <a href="#" className="text-xs text-gray-400 hover:text-primary transition-colors">Cookies</a>
                    </div>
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
