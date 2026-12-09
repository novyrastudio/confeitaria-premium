import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface State {
  error: Error | null
}

/** Evita a "tela branca": se algo quebrar, mostra uma mensagem em vez de nada. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erro na aplicação:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <main style={{ minHeight: '100vh', background: '#F5EBD8', color: '#3B241B', padding: '2rem', fontFamily: 'sans-serif' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Algo deu errado ao carregar a página</h1>
        <p style={{ marginBottom: '1rem', opacity: 0.85 }}>
          Tente recarregar. Se continuar, envie esta mensagem para quem mantém o site:
        </p>
        <pre style={{ whiteSpace: 'pre-wrap', background: '#E8D5B9', color: '#281710', padding: '1rem', borderRadius: 8, fontSize: 13 }}>
          {this.state.error.message}
        </pre>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{ marginTop: '1.5rem', background: '#C49A36', color: '#281710', border: 0, borderRadius: 999, padding: '0.75rem 1.5rem', cursor: 'pointer' }}
        >
          Recarregar
        </button>
      </main>
    )
  }
}
