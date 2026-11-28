import { useEffect, useRef, useState } from 'react'
import CadenaPalabras from '../components/game/CadenaPalabras'
import FormularioPalabra from '../components/game/FormularioPalabra'
import MensajeFeedback from '../components/game/MensajeFeedback'
import PanelEstadisticas from '../components/game/PanelEstadisticas'
import ResumenFinal from '../components/game/ResumenFinal'
import { ApiError, validarPalabraEnDiccionario } from '../services/api'
import type { EstadoPartida, MensajeJuego, ResultadoRanking } from '../types'
import { calcularPuntajeCadena } from '../utils/formatters'
import {
  reproducirSonidoAcierto,
  reproducirSonidoError,
  reproducirSonidoFinPartida,
  reproducirSonidoRecord,
} from '../utils/sounds'
import {
  obtenerLetraInicialRequerida,
  SEGUNDOS_POR_TURNO,
  validarPalabraLocal,
} from '../utils/validators'
import './Jugar.css'

export interface JugarProps {
  sonidoActivo: boolean
  onPartidaFinalizada: (puntaje: number, cantidadPalabras: number) => ResultadoRanking
}

export default function Jugar({ sonidoActivo, onPartidaFinalizada }: JugarProps) {
  const [palabras, setPalabras] = useState<string[]>([])
  const [estado, setEstado] = useState<EstadoPartida>('esperando')
  const [tiempoRestante, setTiempoRestante] = useState<number>(SEGUNDOS_POR_TURNO)
  const [validando, setValidando] = useState(false)
  const [mensaje, setMensaje] = useState<MensajeJuego | null>(null)
  const [resultadoRanking, setResultadoRanking] = useState<ResultadoRanking | null>(null)
  const [claveFormulario, setClaveFormulario] = useState(0)

  const partidaFinalizadaRef = useRef(false)
  const puntajeGuardadoRef = useRef(false)
  const partidaIdRef = useRef(0)
  const sonidoActivoRef = useRef(sonidoActivo)

  const puntaje = calcularPuntajeCadena(palabras)
  const letraRequerida = obtenerLetraInicialRequerida(palabras)

  useEffect(() => {
    sonidoActivoRef.current = sonidoActivo
  }, [sonidoActivo])

  // Invalida cualquier consulta en curso si el usuario abandona la vista
  useEffect(() => {
    return () => {
      partidaIdRef.current += 1
    }
  }, [])

  // El temporizador arranca con la primera palabra válida y se reinicia en cada acierto
  useEffect(() => {
    if (estado !== 'jugando') return

    const intervalo = window.setInterval(() => {
      setTiempoRestante((actual) => Math.max(0, actual - 1))
    }, 1000)

    return () => window.clearInterval(intervalo)
  }, [estado, palabras.length])

  useEffect(() => {
    if (estado === 'jugando' && tiempoRestante === 0) {
      partidaFinalizadaRef.current = true
      setEstado('finalizada')
      setMensaje(null)

      let resultado: ResultadoRanking | null = null
      if (palabras.length > 0 && !puntajeGuardadoRef.current) {
        puntajeGuardadoRef.current = true
        resultado = onPartidaFinalizada(puntaje, palabras.length)
        setResultadoRanking(resultado)
      }

      if (sonidoActivoRef.current) {
        if (resultado?.esNuevoRecord) {
          reproducirSonidoRecord()
        } else {
          reproducirSonidoFinPartida()
        }
      }
    }
  }, [estado, tiempoRestante, palabras.length, puntaje, onPartidaFinalizada])

  const handleEnviarPalabra = async (entrada: string): Promise<boolean> => {
    if (validando || estado === 'finalizada' || partidaFinalizadaRef.current) {
      return false
    }

    const validacionLocal = validarPalabraLocal(entrada, palabras)
    if (!validacionLocal.valida) {
      if (sonidoActivoRef.current) {
        reproducirSonidoError()
      }
      setMensaje({ tipo: 'error', texto: validacionLocal.motivo })
      return false
    }

    const { palabra } = validacionLocal
    const idPartidaActual = partidaIdRef.current

    try {
      setValidando(true)
      const existe = await validarPalabraEnDiccionario(palabra)

      // Si el reloj llegó a cero o se reinició mientras respondía la API, ignoramos el resultado
      if (partidaFinalizadaRef.current || partidaIdRef.current !== idPartidaActual) {
        return false
      }

      if (!existe) {
        if (sonidoActivoRef.current) {
          reproducirSonidoError()
        }
        setMensaje({
          tipo: 'error',
          texto: `La palabra "${palabra}" no existe en el diccionario español.`,
        })
        return false
      }

      if (sonidoActivoRef.current) {
        reproducirSonidoAcierto()
      }

      setPalabras((previas) => [...previas, palabra])
      setTiempoRestante(SEGUNDOS_POR_TURNO)
      setEstado('jugando')
      setMensaje({
        tipo: 'exito',
        texto: `"${palabra}" aceptada (+${palabra.length} pts).`,
      })
      return true
    } catch (error: unknown) {
      if (partidaFinalizadaRef.current || partidaIdRef.current !== idPartidaActual) {
        return false
      }

      if (sonidoActivoRef.current) {
        reproducirSonidoError()
      }

      const texto =
        error instanceof ApiError
          ? error.message
          : 'No se pudo validar la palabra. Intentá nuevamente.'
      setMensaje({ tipo: 'error', texto })
      return false
    } finally {
      if (partidaIdRef.current === idPartidaActual) {
        setValidando(false)
      }
    }
  }

  const handleReiniciar = () => {
    partidaIdRef.current += 1
    partidaFinalizadaRef.current = false
    puntajeGuardadoRef.current = false
    setPalabras([])
    setEstado('esperando')
    setTiempoRestante(SEGUNDOS_POR_TURNO)
    setValidando(false)
    setMensaje(null)
    setResultadoRanking(null)
    setClaveFormulario((prev) => prev + 1)
  }

  return (
    <section className="jugar" aria-label="Juego Palabras Encadenadas">
      {estado === 'finalizada' ? (
        <ResumenFinal
          puntajeFinal={puntaje}
          cantidadPalabras={palabras.length}
          resultadoRanking={resultadoRanking}
          onReiniciar={handleReiniciar}
        />
      ) : (
        <>
          <PanelEstadisticas
            puntaje={puntaje}
            cantidadPalabras={palabras.length}
            letraRequerida={letraRequerida}
            tiempoRestante={tiempoRestante}
            estado={estado}
          />

          <FormularioPalabra
            key={claveFormulario}
            letraRequerida={letraRequerida}
            validando={validando}
            onEnviarPalabra={handleEnviarPalabra}
          />

          {mensaje && <MensajeFeedback mensaje={mensaje} />}

          <CadenaPalabras palabras={palabras} />

          {estado === 'jugando' && (
            <div className="jugar__footer">
              <button
                type="button"
                className="jugar__btn-reiniciar"
                onClick={handleReiniciar}
              >
                Reiniciar partida
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
