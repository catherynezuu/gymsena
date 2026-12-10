import { useEffect } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { api } from './api'
import Categorias from './pages/Categorias'
import Elementos from './pages/Elementos'

export default function App() {
  useEffect(() => {
    api('/api/csrf/').catch(() => {})
  }, [])

  return (
    <BrowserRouter>
      <div className="app">
        <aside className="lateral">
          <div className="marca">
            <span className="logo">E</span>
            <span>Equipa</span>
          </div>
          <nav>
            <NavLink to="/elementos">Elementos</NavLink>
            <NavLink to="/categorias">Categorías</NavLink>
          </nav>
        </aside>
        <main className="contenido">
          <Routes>
            <Route path="/" element={<Navigate to="/elementos" replace />} />
            <Route path="/elementos" element={<Elementos />} />
            <Route path="/categorias" element={<Categorias />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}