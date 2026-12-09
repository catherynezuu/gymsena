import { useEffect, useState } from 'react'

type Categoria = { id: number; nombre: string }

function getCookie(name: string) {
  return document.cookie
    .split('; ')
    .find((c) => c.startsWith(name + '='))
    ?.split('=')[1]
}

async function api(url: string, options: RequestInit = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCookie('csrftoken') ?? '',
    },
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    if (res.status === 403 && !String(data.detail ?? '').includes('CSRF')) {
      throw new Error('Inicia sesión en Django primero')
    }
    throw new Error(data.detail ?? 'Error ' + res.status)
  }
  return res.status === 204 ? null : res.json()
}

export default function App() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState('')

  const cargar = () =>
    api('/api/categorias/').then(setCategorias).catch((e) => setError(e.message))

  useEffect(() => {
    api('/api/csrf/').then(cargar).catch((e) => setError(e.message))
  }, [])

  const crear = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nombre.trim()) return
    setError('')
    try {
      await api('/api/categorias/', {
        method: 'POST',
        body: JSON.stringify({ nombre }),
      })
      setNombre('')
      cargar()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const eliminar = async (id: number) => {
    setError('')
    try {
      await api(`/api/categorias/${id}/`, { method: 'DELETE' })
      cargar()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <main style={{ maxWidth: 520, margin: '32px auto', padding: 16 }}>
      <h1>GymSENA</h1>
      <h2>Categorías</h2>

      <form onSubmit={crear} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nueva categoría"
          style={{ flex: 1, padding: 8 }}
        />
        <button type="submit">Agregar</button>
      </form>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {categorias.map((c) => (
          <li
            key={c.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '8px 0',
              borderBottom: '1px solid #ddd',
            }}
          >
            {c.nombre}
            <button onClick={() => eliminar(c.id)}>Eliminar</button>
          </li>
        ))}
      </ul>
    </main>
  )
}