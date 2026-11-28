import { Link, NavLink } from 'react-router-dom'
import type { Tema } from '../../types'
import './Navbar.css'

export interface NavbarProps {
  tema: Tema
  sonidoActivo: boolean
  onToggleTema: () => void
  onToggleSonido: () => void
}

export default function Navbar({
  tema,
  sonidoActivo,
  onToggleTema,
  onToggleSonido,
}: NavbarProps) {
  const esOscuro = tema === 'dark'

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__brand">
          <span className="navbar__badge" aria-hidden="true">
            A→Z
          </span>
          <span className="navbar__title">Palabras Encadenadas</span>
        </Link>

        <div className="navbar__acciones">
          <nav className="navbar__nav" aria-label="Navegación principal">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
              }
            >
              Jugar
            </NavLink>
            <NavLink
              to="/ranking"
              className={({ isActive }) =>
                isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
              }
            >
              Ranking
            </NavLink>
          </nav>

          <div className="navbar__controles">
            <button
              type="button"
              className={
                sonidoActivo
                  ? 'navbar__icon-btn navbar__icon-btn--activo'
                  : 'navbar__icon-btn'
              }
              onClick={onToggleSonido}
              aria-label={sonidoActivo ? 'Silenciar sonidos' : 'Activar sonidos'}
              title={sonidoActivo ? 'Silenciar sonidos' : 'Activar sonidos'}
            >
              {sonidoActivo ? (
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="22" y1="9" x2="16" y2="15" />
                  <line x1="16" y1="9" x2="22" y2="15" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className="navbar__icon-btn"
              onClick={onToggleTema}
              aria-label={esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={esOscuro ? 'Modo claro' : 'Modo oscuro'}
            >
              {esOscuro ? (
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" />
                  <path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" />
                  <path d="m19.07 4.93-1.41 1.41" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
