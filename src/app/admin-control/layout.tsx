import './cms.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Hypersound Admin Control',
  description: 'Hypersound Music Administrative Console',
  robots: {
    index: false,
    follow: false,
  },
}

export default function AdminControlLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body suppressHydrationWarning id="cms-root" className="bg-[#F8FAFC] text-slate-900 antialiased font-sans">
        {children}
      </body>
    </html>
  )
}
