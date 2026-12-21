import { Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import UiKitPage from '@/app/pages/UiKitPage'

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route
          index
          element={
            <div className="rounded-[28px] border border-line bg-surface/70 p-6 text-muted backdrop-blur-xl">
              لوحة التحكم
            </div>
          }
        />
        <Route path="ui-kit" element={<UiKitPage />} />
        <Route path="*" element={<p className="p-6 text-muted">قيد الإنشاء</p>} />
      </Route>
    </Routes>
  )
}