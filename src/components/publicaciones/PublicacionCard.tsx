import { Link } from 'react-router-dom'
import type { Publicacion } from '../../types/database'
import { buildWhatsAppLink } from '../../lib/whatsapp'
import ReputacionBadge from '../perfil/ReputacionBadge'

const CAT_EMOJI: Record<string, string> = {
  objetos:      '📦',
  servicios:    '🔧',
  cocheras:     '🚗',
  herramientas: '🪛',
}

interface Props {
  pub: Publicacion
}

export default function PublicacionCard({ pub }: Props) {
  const perfil = pub.perfiles as any

  const precioStr = pub.precio
    ? `$${pub.precio.toLocaleString('es-AR')}`
    : 'A convenir'

  return (
    <div className="pub-card">
      {pub.foto_urls[0] && (
        <img src={pub.foto_urls[0]} alt={pub.titulo} className="pub-card-img" />
      )}
      <div className="pub-card-body">
        <span className="pub-cat">{CAT_EMOJI[pub.categoria]} {pub.subcategoria ?? pub.categoria}</span>
        <h3>{pub.titulo}</h3>
        {pub.descripcion && <p className="pub-desc">{pub.descripcion}</p>}
        {pub.disponibilidad && (
          <p className="pub-disp">🕐 {pub.disponibilidad}</p>
        )}
        <p className="pub-precio">{precioStr}{pub.precio_negociable ? ' (negociable)' : ''}</p>
        {perfil && (
          <div className="pub-autor">
            <span>Unidad {perfil.unidad}</span>
            <ReputacionBadge score={perfil.reputacion_score} total={perfil.total_calificaciones} />
          </div>
        )}
        <div className="pub-actions">
          <Link to={`/publicacion/${pub.id}`} className="btn-secondary">Ver más</Link>
          <a
            href={buildWhatsAppLink(pub, perfil?.nombre ?? '')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp"
          >
            Me interesa
          </a>
        </div>
      </div>
    </div>
  )
}
