import { Outlet } from 'react-router-dom'
import { Footer } from '@/shared/components/layout/Footer'
import { Header } from '@/shared/components/layout/Header'
import { Sidebar } from '@/shared/components/layout/Sidebar'
import { ScrollProgress } from '@/shared/components/ui/ScrollProgress/ScrollProgress'
import { ScrollToTop } from '@/shared/components/ui/ScrollToTop/ScrollToTop'

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-surface-2">
      <ScrollProgress />
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col gap-4 px-4 py-4">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
      <ScrollToTop />
    </div>
  )
}