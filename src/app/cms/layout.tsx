import './cms.css'

export const metadata = {
  title: 'Hypersound CMS',
  description: 'Content Management System',
}

export default function CMSLayout({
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
