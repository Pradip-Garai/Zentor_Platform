import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import Header from "@/components/header";
import { ThemeProvider } from "next-themes";
import { neobrutalism } from "@clerk/themes";
import { DotBackground } from "@/components/ui/DotBackground";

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
            {/* Global dot background that appears on all pages */}
            <DotBackground />

            <Header>

            </Header>

            <main className="relative z-10 min-h-screen mt-20">
              {children}
            </main>

            <footer className="bg-[#7ea2c9] dark:bg-muted/50 py-12">
              <div className="container mx-auto px-4 text-center text-gray-200">
                <p className="text-sm mb-4">
                  A calm and focused guide on your journey to success
                </p>
                <p className="text-sm">
                  Made with ❤️ by the Zentor Team
                </p>
              </div>
            </footer>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
