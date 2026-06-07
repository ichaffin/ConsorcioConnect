import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'

export default function RegistroPage() {
  const user     = useAuthStore(s => s.user)
  const navigate = useNavigate()

  const [nombre,   setNombre]   = useState('')
  const [unidad,   setUnidad]   = useState('')
  const [codigo,   setCodigo]   = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    setLoading(true)
    setError('')

    const { data: consorcio, error: errC } = await supabase
      .from('consorcios')
      .select('id')
      .eq('codigo', codigo.trim().toUpperCase())
      .single()

    if (errC || !consorcio) {
      setError('Código de consorcio inválido. Pedíselo al administrador.')
      setLoading(false)
      return
    }

    const { error: errP } = await supabase.from('perfiles').insert({
      consorcio_id: consorcio.id,
      user_id:      user.id,
      nombre:       nombre.trim(),
      unidad:       unidad.trim(),
    })

    if (errP) {
      setError(errP.message)
    } else {
      navigate('/')
    }
    setLoading(false)
  }

  return (
    <div className="auth-container">
      <h1>Completá tu perfil</h1>
      <p>Necesitás el código de tu consorcio para ingresar.</p>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Código de consorcio (ej: CABALLITO-55)"
          value={codigo}
          onChange={e => setCodigo(e.target.value)}
          required
        />
        <input
          placeholder="Tu nombre"
          value={nombre}
          onChange={e => setNombre(e.target.value)}
          required
        />
        <input
          placeholder="Número de unidad / lote"
          value={unidad}
          onChange={e => setUnidad(e.target.value)}
          required
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Registrando...' : 'Unirme al consorcio'}
        </button>
      </form>
    </div>
  )
}
