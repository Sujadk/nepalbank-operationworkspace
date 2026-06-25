import type { Metadata } from 'next'
import { Poppins, Inter } from 'next/font/google'
import './globals.css'
import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter' })
const poppins = Poppins({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-poppins' })

export const metadata: Metadata = {
  title: 'nepalbank — Operations Workspace',
  description: 'Internal AI productivity & automation workspace for nepalbank. Banking Built Around You.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${poppins.variable} bg-slate-50 text-slate-900 antialiased`}>
        {/* Sidebar */}
        <Sidebar />

        {/* Main content — offset by sidebar width */}
        <div className="ml-64 min-h-screen flex flex-col">
          <Header />
          <main className="flex-1 p-6 scrollbar-thin overflow-y-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
