import { useEffect, useState } from 'react'
import { api } from '../api'

type Categoria = { id: number; nombre: string }
type Elemento = {
  id: number
  codigo: number
  nombre: string
  categoria: number
  categoria_nombre: string
  stock: number
  disponibles: number
}

const VACIO = { codigo: '', nombre: '', categoria: '', stock: '' }

const nivel = (el: Elemento) =>
  el.disponibles === 0
    ? 'chip-rojo'
    : el.disponibles <= el.stock * 0.2
      ? 'chip-ambar'
      : 'chip-verde'

export default function Elementos() {
  const [elementos, setElementos] = useState<Elemento[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [form, setForm] = useState(VACIO)
  const [editandoId, setEditandoId] = useState<number | null>(null)
  const [filtro, setFiltro] = useState('')
  const [error, setError] = useState('')

  const cargar = () =>
    api<Elemento[]>('/api/inventario/')
      .then(setElementos)
      .catch((e) => setError(e.message))

  useEffect(() => {
    cargar()
    api<Categoria[]>('/api/categorias/')
      .then(setCategorias)
      .catch((e) => setError(e.message))
  }, [])

  const cambiar = (campo: keyof typeof VACIO, valor: string) =>
    setForm({ ...form, [campo]: valor })

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const cuerpo = {
      codigo: Number(form.codigo),
      nombre: form.nombre,
      categoria: Number(form.categoria),
      stock: Number(form.stock),
    }
    try {
      if (editandoId === null) {
        await api('/api/inventario/', {
          method: 'POST',
          body: JSON.stringify(cuerpo),
        })
      } else {
        await api(`/api/inventario/${editandoId}/`, {
          method: 'PUT',
          body: JSON.stringify(cuerpo),
        })
      }
      cancelar()
      cargar()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const editar = (el: Elemento) => {
    setEditandoId(el.id)
    setForm({
      codigo: String(el.codigo),
      nombre: el.nombre,
      categoria: String(el.categoria),
      stock: String(el.stock),
    })
    setError('')
  }

  const cancelar = () => {
    setEditandoId(null)
    setForm(VACIO)
  }

  const eliminar = async (el: Elemento) => {
    if (!window.confirm(`¿Eliminar "${el.nombre}"?`)) return
    setError('')
    try {
      await api(`/api/inventario/${el.id}/`, { method: 'DELETE' })
      cargar()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const visibles = elementos.filter((el) =>
    el.nombre.toLowerCase().includes(filtro.toLowerCase())
  )

  return (
    <section>
      <h2>Elementos</h2>
      <p className="subtitulo">Inventario de equipos y su disponibilidad.</p>

      <form onSubmit={guardar} className="formulario">
        <input
          type="number"
          min={1}
          placeholder="Código"
          value={form.codigo}
          onChange={(e) => cambiar('codigo', e.target.value)}
          required
        />
        <input
          placeholder="Nombre"
          value={form.nombre}
          onChange={(e) => cambiar('nombre', e.target.value)}
          required
        />
        <select
          value={form.categoria}
          onChange={(e) => cambiar('categoria', e.target.value)}
          required
        >
          <option value="">Categoría</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={0}
          placeholder="Stock"
          value={form.stock}
          onChange={(e) => cambiar('stock', e.target.value)}
          required
        />
        <button type="submit">{editandoId === null ? 'Agregar' : 'Guardar'}</button>
        {editandoId !== null && (
          <button type="button" className="secundario" onClick={cancelar}>
            Cancelar
          </button>
        )}
      </form>

      {error && <p className="error">{error}</p>}

      <input
        className="filtro"
        placeholder="Filtrar elementos"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
      />

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Código</th>
            <th>Categoría</th>
            <th>Stock</th>
            <th>Disponibles</th>
            <th>Actualizar</th>
            <th>Eliminar</th>
          </tr>
        </thead>
        <tbody>
          {visibles.map((el) => (
            <tr key={el.id}>
              <td>{el.nombre}</td>
              <td>{el.codigo}</td>
              <td>{el.categoria_nombre}</td>
              <td>{el.stock}</td>
              <td>
                <span className={'chip ' + nivel(el)}>{el.disponibles}</span>
              </td>
              <td>
                <button className="secundario" onClick={() => editar(el)}>
                  Actualizar
                </button>
              </td>
              <td>
                <button className="peligro" onClick={() => eliminar(el)}>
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