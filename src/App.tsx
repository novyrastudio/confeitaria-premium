import { lazy, Suspense } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import { StoreProvider } from './hooks/useStore'
import { CartProvider } from './hooks/useCart'
import Home from './pages/Home'

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-creme px-6 text-center text-cafe">
      <h1 className="text-6xl">Página não encontrada</h1>
      <p className="text-cafe/70">Parece que este doce saiu do cardápio.</p>
      <Link to="/" className="btn btn-gold">
        Voltar ao início
      </Link>
    </main>
  )
}

function Loading() {
  return <div className="p-10 text-center text-sm text-cafe/60">Carregando…</div>
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <CartProvider>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/admin/*" element={<Navigate to="/admin/index.html" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </CartProvider>
      </StoreProvider>
    </AuthProvider>
  )
}
