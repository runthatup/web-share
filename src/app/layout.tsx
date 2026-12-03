import { Barlow, Inter } from "next/font/google"
import "../../styles/globals.css"

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-barlow",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

export const metadata = {
  metadataBase: new URL("https://runthatup.com"),
  title: "RunThatUp. Move together on your own time.",
  description:
    "RunThatUp turns steps, distance, and calories into shared events with live leaderboards. Host or join events, climb the leaderboard, and feel the community move with you on iOS and Android.",
  keywords: ["fitness", "running", "steps", "health", "social", "events", "leaderboard", "ios", "android"],
  authors: [{ name: "RunThatUp" }],
  openGraph: {
    title: "RunThatUp. Move together on your own time.",
    description:
      "Host or join fitness events, move on one shared metric, and climb a live leaderboard on iOS and Android.",
    type: "website",
    siteName: "RunThatUp",
  },
  twitter: {
    card: "summary_large_image",
    title: "RunThatUp. Move together on your own time.",
    description:
      "Host or join fitness events, move on one shared metric, and climb a live leaderboard on iOS and Android.",
  },
  icons: {
    icon: "/favicon.ico",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${barlow.variable} ${inter.variable}`}>
      <body className="font-sans">
        {children}
      </body>
    </html>
  )
}

