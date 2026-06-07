export type TipoConsorcio = 'vertical' | 'horizontal'
export type RolPerfil    = 'vecino' | 'admin' | 'superadmin'
export type CatPrincipal = 'objetos' | 'servicios' | 'cocheras' | 'herramientas'
export type EstadoPub    = 'activa' | 'cerrada' | 'vendida' | 'pausada'
export type TipoQuorum   = 'mayoria_simple' | 'dos_tercios' | 'unanimidad'
export type EstadoVot    = 'abierta' | 'cerrada' | 'cancelada'

export interface Consorcio {
  id:             string
  codigo:         string
  nombre:         string
  tipo:           TipoConsorcio
  unidades_total: number
  created_at:     string
}

export interface Perfil {
  id:                   string
  consorcio_id:         string
  user_id:              string
  nombre:               string
  unidad:               string
  foto_url:             string | null
  rol:                  RolPerfil
  reputacion_score:     number | null
  total_calificaciones: number
  created_at:           string
}

export interface Publicacion {
  id:                string
  consorcio_id:      string
  autor_id:          string
  categoria:         CatPrincipal
  subcategoria:      string | null
  titulo:            string
  descripcion:       string | null
  precio:            number | null
  precio_negociable: boolean
  disponibilidad:    string | null
  foto_urls:         string[]
  estado:            EstadoPub
  created_at:        string
  updated_at:        string
  perfiles?:         Perfil
}

export interface Calificacion {
  id:              string
  from_perfil_id:  string
  to_perfil_id:    string
  publicacion_id:  string
  score:           number
  comentario:      string | null
  created_at:      string
}

export interface Votacion {
  id:           string
  consorcio_id: string
  titulo:       string
  descripcion:  string | null
  opciones:     string[]
  tipo_quorum:  TipoQuorum
  quorum_pct:   number
  fecha_cierre: string | null
  estado:       EstadoVot
  creado_por:   string | null
  created_at:   string
}

export interface Voto {
  id:          string
  votacion_id: string
  perfil_id:   string
  opcion:      string
  created_at:  string
}

// Tipo genérico para la DB (usado por createClient)
export type Database = {
  public: {
    Tables: {
      consorcios:     { Row: Consorcio;    Insert: Omit<Consorcio, 'id' | 'created_at'>;    Update: Partial<Omit<Consorcio, 'id'>> }
      perfiles:       { Row: Perfil;       Insert: Omit<Perfil, 'id' | 'created_at' | 'reputacion_score' | 'total_calificaciones'>; Update: Partial<Omit<Perfil, 'id'>> }
      publicaciones:  { Row: Publicacion;  Insert: Omit<Publicacion, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Omit<Publicacion, 'id'>> }
      calificaciones: { Row: Calificacion; Insert: Omit<Calificacion, 'id' | 'created_at'>; Update: never }
      votaciones:     { Row: Votacion;     Insert: Omit<Votacion, 'id' | 'created_at'>;     Update: Partial<Omit<Votacion, 'id'>> }
      votos:          { Row: Voto;         Insert: Omit<Voto, 'id' | 'created_at'>;         Update: never }
    }
  }
}
