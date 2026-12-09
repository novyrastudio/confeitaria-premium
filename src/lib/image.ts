/**
 * Redimensiona (máx. 1600px) e converte para WebP antes do envio.
 * Fotos de celular têm vários MB; isso deixa o site rápido no mobile.
 * Se algo falhar, devolve o arquivo original.
 */
export async function optimizeImage(file: File, maxSize = 1600): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
    const w = Math.round(bitmap.width * scale)
    const h = Math.round(bitmap.height * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(bitmap, 0, 0, w, h)
    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.85),
    )
    return blob ?? file
  } catch {
    return file
  }
}

/**
 * Para fotos do Unsplash (usadas no seed demonstrativo) pede ao CDN a largura certa
 * em vez de baixar a imagem grande: cartões 640, destaque 1100 etc. Outras URLs
 * (ex.: fotos enviadas pelo painel) passam sem alteração.
 */
export function sizedImage(url: string | null, width: number): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.hostname !== 'images.unsplash.com') return url
    u.searchParams.set('w', String(width))
    u.searchParams.set('q', '75')
    u.searchParams.set('auto', 'format')
    u.searchParams.set('fit', 'crop')
    return u.toString()
  } catch {
    return url
  }
}
