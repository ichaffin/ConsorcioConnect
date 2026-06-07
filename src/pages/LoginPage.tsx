import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  const [email, setEmail]     = useState('')
  const [sent, setSent]       = useState(false)
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    })
    if (error) setError(error.message)
    else setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <div className="auth-container">
        <h1>Revisá tu email</h1>
        <p>Te enviamos un link mágico a <strong>{email}</strong>.</p>
        <p>Hacé clic en el link para ingresar — no necesitás contraseña.</p>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <h1>ConsorcioConnect</h1>
      <p>Ingresá con tu email. Sin contraseña.</p>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="tu@email.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          disabled={loading}
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading || !email}>
          {loading ? 'Enviando...' : 'Enviar link'}
        </button>
      </form>
    </div>
  )
}
