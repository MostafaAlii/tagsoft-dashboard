import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { Spinner } from '@/shared/components/ui/Spinner/Spinner'

const UiKitPage = lazy(() => import('@/app/pages/UiKitPage'))

// fallback بسيط للـ lazy loading
function PageLoader() {
  return (
    <div className="grid min-h-40 place-items-center">
      <Spinner size="lg" />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<div>لوحة التحكم</div>} />
        <Route
          path="ui-kit"
          element={
            <Suspense fallback={<PageLoader />}>
              <UiKitPage />
            </Suspense>
          }
        />
        <Route path="*" element={<p>قيد الإنشاء</p>} />
      </Route>
    </Routes>
  )
}