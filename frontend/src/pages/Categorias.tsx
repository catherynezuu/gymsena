import { useEffect, useState } from 'react'
import { api } from '../api'

type Categoria = { id: number; nombre: string }

export default function Categorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState('')

  const cargar = () =>
    api<Categoria[]>('/api/categorias/')
      .then(setCategorias)
      .catch((e) => setError(e.message))

  useEffect(() => {
    cargar()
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
    <section>
      <h2>Categorías</h2>

      <form onSubmit={crear} className="fila">
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nueva categoría"
        />
        <button type="submit">Agregar</button>
      </form>

      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Eliminar</th>
          </tr>
        </thead>
        <tbody>
          {categorias.map((c) => (
            <tr key={c.id}>
              <td>{c.nombre}</td>
              <td>
                <button className="peligro" onClick={() => eliminar(c.id)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}