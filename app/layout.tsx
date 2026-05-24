import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable
      )}
    >
      <body className="min-h-screen w-full">
        <ThemeProvider>
          <header className="flex items-center justify-between border-b p-4">
            <div className="0 flex items-center gap-2 font-semibold">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold">
                IP
              </div>
              <span>Interview Generator</span>
            </div>
          </header>
          <div className="mx-auto flex max-w-6xl items-center">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  )
}
