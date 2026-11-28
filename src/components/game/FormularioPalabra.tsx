import { FormEvent, useEffect, useRef, useState } from 'react'
import './FormularioPalabra.css'

export interface FormularioPalabraProps {
  letraRequerida: string
  validando: boolean
  onEnviarPalabra: (palabra: string) => Promise<boolean>
}

export default function FormularioPalabra({
  letraRequerida,
  validando,
  onEnviarPalabra,
}: FormularioPalabraProps) {
  const [entrada, setEntrada] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!validando) {
      inputRef.current?.focus()
    }
  }, [validando])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (validando) return

    const aceptada = await onEnviarPalabra(entrada)
    if (aceptada) {
      setEntrada('')
    } else {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }

  return (
    <form className="formulario-palabra" onSubmit={handleSubmit}>
      <label htmlFor="input-palabra" className="sr-only">
        Ingresá una palabra
      </label>

      <div className="formulario-palabra__controles">
        <input
          ref={inputRef}
          id="input-palabra"
          type="text"
          className="formulario-palabra__input"
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          placeholder={
            letraRequerida
              ? `Palabra que empiece con ${letraRequerida.toUpperCase()}...`
              : 'Escribí cualquier palabra para empezar...'
          }
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          disabled={validando}
        />

        <button
          type="submit"
          className="formulario-palabra__btn"
          disabled={validando || entrada.trim().length === 0}
        >
          {validando ? 'Validando...' : 'Enviar'}
        </button>
      </div>
    </form>
  )
}
