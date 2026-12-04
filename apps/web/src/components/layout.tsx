import type { ReactNode } from 'react'
import Footer from './footer'
import { Header } from './header'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex w-full flex-col">
      <Header />
      <main className="flex-auto">{children}</main>
      <Footer />
    </div>
  )
}
