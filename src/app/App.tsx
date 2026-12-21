import { Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<p className="text-muted">لوحة التحكم</p>} />
        <Route path="*" element={<p className="text-muted">قيد الإنشاء</p>} />
      </Route>
    </Routes>
  )
}
