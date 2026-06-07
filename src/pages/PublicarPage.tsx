import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import type { CatPrincipal } from '../types/database'

const SUBCATEGORIAS: Record<CatPrincipal, string[]> = {
  objetos:      ['Venta', 'Regalo / Donación', 'Préstamo'],
  servicios:    ['Gastronomía', 'Reparaciones', 'Manualidades', 'Clases / Tutorías', 'Mascotas', 'Transporte / Mandados'],
  cocheras:     ['Por horas', 'Por días', 'Mensual'],
  herramientas: ['Préstamo gratuito', 'Alquiler por día'],
}

export default function PublicarPage() {
  const perfil   = useAuthStore(s => s.perfil)
  const navigate = useNavigate()

  const [categoria,    setCategoria]    = useState<CatPrincipal>('objetos')
  const [subcategoria, setSubcategoria] = useState(SUBCATEGORIAS.objetos[0])
  const [titulo,       setTitulo]       = useState('')
  const [descripcion,  setDescripcion]  = useState('')
  const [precio,       setPrecio]       = useState('')
  const [negociable,   setNegociable]   = useState(false)
  const [disponibilidad, setDisponibilidad] = useState('')
  const [error,        setError]        = useState('')
  const [loading,      setLoading]      = useState(false)

  function handleCategoria(cat: CatPrincipal) {
    setCategoria(cat)
    setSubcategoria(SUBCATEGORIAS[cat][0])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!perfil) return
    setLoading(true)
    setError('')

    const { error } = await supabase.from('publicaciones').insert({
      consorcio_id:      perfil.consorcio_id,
      autor_id:          perfil.id,
      categoria,
      subcategoria,
      titulo:            titulo.trim(),
      descripcion:       descripcion.trim() || null,
      precio:            precio ? parseFloat(precio) : null,
      precio_negociable: negociable,
      disponibilidad:    disponibilidad.trim() || null,
      estado:            'activa',
    })

    if (error) {
      setError(error.message)
    } else {
      navigate('/')
    }
    setLoading(false)
  }

  return (
    <div className="page">
      <h1>Nueva publicación</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>Categoría</label>
        <div className="cat-tabs">
          {(Object.keys(SUBCATEGORIAS) as CatPrincipal[]).map(cat => (
            <button
              key={cat}
              type="button"
              className={categoria === cat ? 'active' : ''}
              onClick={() => handleCategoria(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <label>Subcategoría</label>
        <select value={subcategoria} onChange={e => setSubcategoria(e.target.value)}>
          {SUBCATEGORIAS[categoria].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <label>Título *</label>
        <input
          value={titulo}
          onChange={e => setTitulo(e.target.value)}
          placeholder="Ej: Taladro Bosch con maletin"
          required
        />

        <label>Descripción</label>
        <textarea
          value={descripcion}
          onChange={e => setDescripcion(e.target.value)}
          placeholder="Estado, marca, condiciones, etc."
          rows={3}
        />

        {categoria === 'servicios' && (
          <>
            <label>Disponibilidad</label>
            <input
              value={disponibilidad}
              onChange={e => setDisponibilidad(e.target.value)}
              placeholder="Ej: Sábados por la mañana, bajo pedido"
            />
          </>
        )}

        <label>Precio (ARS)</label>
        <div className="precio-row">
          <input
            type="number"
            min="0"
            value={precio}
            onChange={e => setPrecio(e.target.value)}
            placeholder="Dejar vacío = A convenir"
          />
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={negociable}
              onChange={e => setNegociable(e.target.checked)}
            />
            Negociable
          </label>
        </div>

        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Publicando...' : 'Publicar'}
        </button>
      </form>
    </div>
  )
}
