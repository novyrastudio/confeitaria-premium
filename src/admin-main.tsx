import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import AdminApp from './AdminApp'
import { AuthProvider } from './hooks/useAuth'
import { StoreProvider } from './hooks/useStore'
import ErrorBoundary from './components/ErrorBoundary'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('admin-root') as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      {window.location.protocol === 'file:' ? (
        <MemoryRouter initialEntries={['/admin/login']}>
          <AuthProvider>
            <StoreProvider>
              <AdminApp />
            </StoreProvider>
          </AuthProvider>
        </MemoryRouter>
      ) : <BrowserRouter>
        <AuthProvider>
          <StoreProvider>
            <AdminApp />
          </StoreProvider>
        </AuthProvider>
      </BrowserRouter>}
    </ErrorBoundary>
  </React.StrictMode>,
)
