import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Blomquiz',
  description: 'Anordna quiz och snabba omröstningar för live-deltagare',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="sv">
      <body>{children}</body>
    </html>
  )
}
