import { Outlet } from 'react-router-dom'
import type { Tema } from '../../types'
import Navbar from './Navbar'
import './Layout.css'

export interface LayoutProps {
  tema: Tema
  sonidoActivo: boolean
  onToggleTema: () => void
  onToggleSonido: () => void
}

export default function Layout({
  tema,
  sonidoActivo,
  onToggleTema,
  onToggleSonido,
}: LayoutProps) {
  return (
    <div className="layout">
      <Navbar
        tema={tema}
        sonidoActivo={sonidoActivo}
        onToggleTema={onToggleTema}
        onToggleSonido={onToggleSonido}
      />
      <main className="layout__content">
        <Outlet />
      </main>
    </div>
  )
}
