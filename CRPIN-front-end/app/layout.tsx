"use client"
import type React from "react"
import { Inter } from "next/font/google"
import "./globals.css"

import { BottomNavigation } from "@/components/bottom-navigation"
import { Footer } from "@/components/layout/footer"
import { Header } from "@/components/layout/header"
import { ThemeProvider } from "@/components/theme-provider"
import { QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from 'react-hot-toast';
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { queryClient } from "@/lib/queryClient"

const inter = Inter({ subsets: ["latin"] })

// export const metadata: Metadata = {
//   title: "CRPIN - Center for Research and Policy Innovation",
//   description: "Dedicated to advancing research and innovation in policy development and implementation.",
//     generator: 'v0.dev'
// }

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider defaultTheme="teal" key="theme-provider">
          <div className="flex min-h-screen flex-col pb-16 md:pb-0">
          <Toaster
  position="top-center"
  reverseOrder={false}
/>
            <Header />
            <main className="flex-1">
            <QueryClientProvider client={queryClient}>
              {children}
              <ReactQueryDevtools initialIsOpen={false} />

              </QueryClientProvider>

              </main>
            <Footer />
            <BottomNavigation />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
