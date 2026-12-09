import { useEffect } from 'react'
import { useStore } from '../hooks/useStore'
import SetupBanner from '../components/SetupBanner'
import Header from '../components/Header'
import Hero from '../components/Hero'
import Catalog from '../components/Catalog'
import About from '../components/About'
import Testimonials from '../components/Testimonials'
import Footer from '../components/Footer'
import WhatsAppFloat from '../components/WhatsAppFloat'
import CartDrawer from '../components/CartDrawer'
import ProductModal from '../components/ProductModal'
import Toast from '../components/Toast'

export default function Home() {
  const { settings } = useStore()

  useEffect(() => {
    document.title = `${settings.store_name} — Confeitaria artesanal`
  }, [settings.store_name])

  useEffect(() => {
    let intersectionObserver: IntersectionObserver | null = null
    if ('IntersectionObserver' in window) {
      intersectionObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            intersectionObserver?.unobserve(entry.target)
          }
        }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    }

    const observe = (node: HTMLElement) => {
      if (!intersectionObserver) {
        node.classList.add('is-visible')
        return
      }
      intersectionObserver.observe(node)
    }

    const observeWithin = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches('[data-reveal]')) observe(root)
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach(observe)
    }

    observeWithin(document)
    // Alguns blocos, como depoimentos, só entram no DOM depois do fetch do Supabase.
    // Observe também os elementos adicionados depois da primeira renderização.
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) observeWithin(node)
      }))
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    return () => {
      mutationObserver.disconnect()
      intersectionObserver?.disconnect()
    }
  }, [])

  return (
    <>
      <SetupBanner />
      <Header />
      <main>
        <Hero />
        <About />
        <Catalog />
        <Testimonials />
      </main>
      <Footer />
      <WhatsAppFloat />
      <ProductModal />
      <CartDrawer />
      <Toast />
    </>
  )
}
