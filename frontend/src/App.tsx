import { useEffect, useState } from 'react'

type Categoria = { id: number; nombre: string }

export default function App() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/categorias/')
      .then((r) => {
        if (!r.ok) {
          throw new Error(
            r.status === 403 ? 'Inicia sesión en Django primero' : 'Error ' + r.status
          )
        }
        return r.json()
      })
      .then(setCategorias)
      .catch((e) => setError(e.message))
  }, [])

  return (
    <main style={{ padding: 24, fontFamily: 'sans-serif' }}>
      <h1>GymSENA</h1>
      <h2>Categorías</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      <ul>
        {categorias.map((c) => (
          <li key={c.id}>{c.nombre}</li>
        ))}
      </ul>
    </main>
  )
}