import { Link } from 'react-router-dom'
import type { ResultadoRanking } from '../../types'
import './ResumenFinal.css'

export interface ResumenFinalProps {
  puntajeFinal: number
  cantidadPalabras: number
  resultadoRanking: ResultadoRanking | null
  onReiniciar: () => void
}

export default function ResumenFinal({
  puntajeFinal,
  cantidadPalabras,
  resultadoRanking,
  onReiniciar,
}: ResumenFinalProps) {
  const esNuevoRecord = Boolean(resultadoRanking?.esNuevoRecord)
  const posicion = resultadoRanking?.posicion ?? null

  const obtenerDescripcion = (): string => {
    if (cantidadPalabras === 0) {
      return 'No llegaste a encadenar palabras en esta partida.'
    }
    if (esNuevoRecord) {
      return '¡Quedaste en el primer puesto del ranking local!'
    }
    if (posicion !== null) {
      return `Entraste en el Top 10 local (récord actual: ${resultadoRanking?.mejorPuntaje} pts).`
    }
    if (resultadoRanking) {
      return `No alcanzó para el Top 10 (récord actual: ${resultadoRanking.mejorPuntaje} pts).`
    }
    return 'Podés consultar los mejores 10 puntajes en el ranking local.'
  }

  return (
    <section
      className={esNuevoRecord ? 'resumen-final resumen-final--record' : 'resumen-final'}
      aria-label="Resumen de partida finalizada"
    >
      <div className="resumen-final__badges">
        <span className="resumen-final__badge">Partida finalizada</span>
        {esNuevoRecord ? (
          <span className="resumen-final__logro resumen-final__logro--record">
            ★ Nuevo récord · #1
          </span>
        ) : posicion !== null ? (
          <span className="resumen-final__logro">Puesto #{posicion} en el ranking</span>
        ) : null}
      </div>

      <h2 className="resumen-final__titulo">
        {esNuevoRecord ? '¡Nuevo récord!' : '¡Se terminó el tiempo!'}
      </h2>
      <p className="resumen-final__descripcion">{obtenerDescripcion()}</p>

      <div className="resumen-final__metricas">
        <div className="resumen-final__metrica">
          <span className="resumen-final__label">Puntaje final</span>
          <strong className="resumen-final__valor">{puntajeFinal}</strong>
        </div>

        <div className="resumen-final__metrica">
          <span className="resumen-final__label">Palabras válidas</span>
          <strong className="resumen-final__valor">{cantidadPalabras}</strong>
        </div>
      </div>

      <div className="resumen-final__acciones">
        <button
          type="button"
          className="resumen-final__btn resumen-final__btn--primario"
          onClick={onReiniciar}
        >
          Jugar de nuevo
        </button>

        <Link to="/ranking" className="resumen-final__btn resumen-final__btn--secundario">
          Ver ranking
        </Link>
      </div>
    </section>
  )
}
