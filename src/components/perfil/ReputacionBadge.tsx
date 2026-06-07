interface Props {
  score: number | null
  total: number
  size?: 'sm' | 'md'
}

function badge(score: number | null, total: number): { label: string; cls: string } {
  if (total < 3)                 return { label: 'Nuevo', cls: 'badge-nuevo' }
  if (!score)                    return { label: 'Nuevo', cls: 'badge-nuevo' }
  if (score >= 4.5 && total >= 15) return { label: 'Top del barrio', cls: 'badge-top' }
  if (score >= 4.0 && total >= 5)  return { label: 'Vecino de confianza', cls: 'badge-confianza' }
  return { label: `${score.toFixed(1)}★`, cls: 'badge-default' }
}

export default function ReputacionBadge({ score, total, size = 'sm' }: Props) {
  const { label, cls } = badge(score, total)
  const stars = score ? '★'.repeat(Math.round(score)) + '☆'.repeat(5 - Math.round(score)) : ''

  return (
    <span className={`reputacion-badge ${cls} ${size}`} title={`${total} calificaciones`}>
      {stars && <span className="stars">{stars}</span>}
      {label}
    </span>
  )
}
