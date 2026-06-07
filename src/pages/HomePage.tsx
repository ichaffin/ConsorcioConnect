import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Publicacion, CatPrincipal } from '../types/database'
import PublicacionCard from '../components/publicaciones/PublicacionCard'

const CATEGORIAS: { value: CatPrincipal | 'todas'; label: string }[] = [
  { value: 'todas',        label: 'Todas' },
  { value: 'objetos',      label: 'Objetos' },
  { value: 'servicios',    label: 'Servicios' },
  { value: 'cocheras',     label: 'Cocheras' },
  { value: 'herramientas', label: 'Herramientas' },
]

export default function HomePage() {
  const [pubs,       setPubs]       = useState<Publicacion[]>([])
  const [categoria,  setCategoria]  = useState<CatPrincipal | 'todas'>('todas')
  const [busqueda,   setBusqueda]   = useState('')
  const [loading,    setLoading]    = useState(true)

  useEffect(() => {
    fetchPubs()
  }, [categoria])

  async function fetchPubs() {
    setLoading(true)
    let q = supabase
      .from('publicaciones')
      .select('*, perfiles(nombre, unidad, reputacion_score, total_calificaciones)')
      .eq('estado', 'activa')
      .order('created_at', { ascending: false })

    if (categoria !== 'todas') q = q.eq('categoria', categoria)

    const { data } = await q
    setPubs((data as Publicacion[]) ?? [])
    setLoading(false)
  }

  const filtradas = busqueda.trim()
    ? pubs.filter(p =>
        p.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
        (p.descripcion ?? '').toLowerCase().includes(busqueda.toLowerCase())
      )
    : pubs

  return (
    <div className="page">
      <header className="page-header">
        <h1>ConsorcioConnect</h1>
        <Link to="/publicar" className="btn-primary">+ Publicar</Link>
      </header>

      <input
        className="search-input"
        placeholder="Buscar publicaciones..."
        value={busqueda}
        onChange={e => setBusqueda(e.target.value)}
      />

      <div className="cat-tabs">
        {CATEGORIAS.map(c => (
          <button
            key={c.value}
            className={categoria === c.value ? 'active' : ''}
            onClick={() => setCategoria(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="loading">Cargando...</p>
      ) : filtradas.length === 0 ? (
        <p className="empty">No hay publicaciones. ¡Sé el primero en publicar!</p>
      ) : (
        <div className="pub-grid">
          {filtradas.map(p => <PublicacionCard key={p.id} pub={p} />)}
        </div>
      )}
    </div>
  )
}
