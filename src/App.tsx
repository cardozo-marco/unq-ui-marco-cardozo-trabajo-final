import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/common/Layout'
import Jugar from './pages/Jugar'
import Ranking from './pages/Ranking'
import { guardarPuntaje, obtenerRanking, vaciarRanking } from './services/ranking'
import type { RegistroPuntaje, ResultadoRanking, Tema } from './types'

const TEMA_STORAGE_KEY = 'palabras_encadenadas_tema'
const SONIDO_STORAGE_KEY = 'palabras_encadenadas_sonido'

function obtenerTemaInicial(): Tema {
  try {
    const guardado = localStorage.getItem(TEMA_STORAGE_KEY)
    if (guardado === 'light' || guardado === 'dark') return guardado
  } catch {
    // Si localStorage no está disponible, se usa la preferencia del sistema
  }

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function obtenerSonidoInicial(): boolean {
  try {
    const guardado = localStorage.getItem(SONIDO_STORAGE_KEY)
    if (guardado === 'false') return false
  } catch {
    // Si localStorage no está disponible, el sonido arranca activo
  }

  return true
}

export default function App() {
  const [ranking, setRanking] = useState<RegistroPuntaje[]>(() => obtenerRanking())
  const [tema, setTema] = useState<Tema>(() => obtenerTemaInicial())
  const [sonidoActivo, setSonidoActivo] = useState<boolean>(() => obtenerSonidoInicial())

  useEffect(() => {
    document.documentElement.dataset.theme = tema
    try {
      localStorage.setItem(TEMA_STORAGE_KEY, tema)
    } catch {
      // Ignorar error de almacenamiento
    }
  }, [tema])

  useEffect(() => {
    try {
      localStorage.setItem(SONIDO_STORAGE_KEY, String(sonidoActivo))
    } catch {
      // Ignorar error de almacenamiento
    }
  }, [sonidoActivo])

  const handleToggleTema = useCallback(() => {
    setTema((actual) => (actual === 'dark' ? 'light' : 'dark'))
  }, [])

  const handleToggleSonido = useCallback(() => {
    setSonidoActivo((activo) => !activo)
  }, [])

  const handlePartidaFinalizada = useCallback(
    (puntaje: number, cantidadPalabras: number): ResultadoRanking => {
      const { registros, resultado } = guardarPuntaje(puntaje, cantidadPalabras)
      setRanking(registros)
      return resultado
    },
    [],
  )

  const handleVaciarRanking = useCallback(() => {
    vaciarRanking()
    setRanking([])
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <Layout
              tema={tema}
              sonidoActivo={sonidoActivo}
              onToggleTema={handleToggleTema}
              onToggleSonido={handleToggleSonido}
            />
          }
        >
          <Route
            path="/"
            element={
              <Jugar
                sonidoActivo={sonidoActivo}
                onPartidaFinalizada={handlePartidaFinalizada}
              />
            }
          />
          <Route
            path="/ranking"
            element={
              <Ranking registros={ranking} onVaciarRanking={handleVaciarRanking} />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
