import type { Publicacion } from '../types/database'

export function buildWhatsAppLink(pub: Publicacion, nombreAutor: string): string {
  const appUrl = window.location.origin
  const msg = encodeURIComponent(
    `Hola ${nombreAutor}! Vi tu publicación "${pub.titulo}" en ConsorcioConnect (${appUrl}/publicacion/${pub.id}) y me interesa. ¿Seguís disponible?`
  )
  return `https://wa.me/?text=${msg}`
}
