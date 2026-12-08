import "./globals.css"
import { Geist, Geist_Mono, /* Inter */ } from "next/font/google"
import type { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"
import { NextIntlClientProvider } from "next-intl"
import { ThemeProvider } from "@/components/theme-provider"
import { ToastProvider } from "./toast-provider"
import { cn } from "@/lib/utils"

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })


export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata")

  return {
    metadataBase: new URL("https://finance-tracking-visualizator.vercel.app"),
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("openGraphTitle"),
      description: t("openGraphDescription"),
      /*  url: "/", */
      type: "website",
      images: [{ url: "/og-dashboard.png", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image" },
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const locale = await getLocale()

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontSans.variable,
        "font-mono",
        geistMono.variable
      )}
    >
      <body>
        <ThemeProvider>
          <NextIntlClientProvider>
            {children}
            <ToastProvider />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
