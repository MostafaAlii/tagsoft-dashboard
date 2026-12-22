import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ErrorBoundary } from '@/app/ErrorBoundary'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { Spinner } from '@/shared/components/ui/Spinner/Spinner'
import { TablesPage } from '@/app/pages/TablesPage'
import { TreeViewPage } from '@/app/pages/TreeViewPage'

const UiKitPage = lazy(() => import('@/app/pages/UiKitPage'))

function PageLoader() {
  return (
    <div className="grid min-h-40 place-items-center">
      <Spinner size="lg" />
    </div>
  )
}

export default function App() {
  const { t } = useTranslation('common')

  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route index element={<div>{t('dashboard')}</div>} />
          <Route
            path="ui-kit"
            element={
              <Suspense fallback={<PageLoader />}>
                <UiKitPage />
              </Suspense>
            }
          />
          <Route path="tables" element={<TablesPage />} />
          <Route path="tree-view" element={<TreeViewPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  )
}