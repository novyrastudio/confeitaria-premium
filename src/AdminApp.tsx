import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import RequireAdmin from './admin/RequireAdmin'

const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const Login = lazy(() => import('./admin/Login'))
const Dashboard = lazy(() => import('./admin/Dashboard'))
const OrdersPage = lazy(() => import('./admin/OrdersPage'))
const ProductsPage = lazy(() => import('./admin/ProductsPage'))
const CategoriesPage = lazy(() => import('./admin/CategoriesPage'))
const TestimonialsPage = lazy(() => import('./admin/TestimonialsPage'))
const SettingsPage = lazy(() => import('./admin/SettingsPage'))
const DemoAdmin = lazy(() => import('./admin/DemoAdmin'))

function Loading() {
  return <div className="p-10 text-center text-sm text-cafe/60">Carregando painel…</div>
}

export default function AdminApp() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/admin/index.html" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin/demo" element={<DemoAdmin />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="pedidos" element={<OrdersPage />} />
          <Route path="produtos" element={<ProductsPage />} />
          <Route path="categorias" element={<CategoriesPage />} />
          <Route path="depoimentos" element={<TestimonialsPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </Suspense>
  )
}
