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
    <html lang="en" className="dark" suppressHydrationWarning>
      <body suppressHydrationWarning id="cms-root">
        {children}
      </body>
    </html>
  )
}
