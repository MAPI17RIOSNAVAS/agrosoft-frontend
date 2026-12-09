import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Bot, Send, X } from 'lucide-react'
import { preguntarAsistente } from '../../services/asistente'
import { ApiError } from '../../lib/api'

interface Mensaje {
  id: number
  deUsuario: boolean
  texto: string
}

const BIENVENIDA = 'Hola, soy el asistente de AGROSOFT. ¿En qué puedo ayudarte con la gestión agrícola?'
const ESCRIBIENDO = 'Escribiendo…'
const MAX_CARACTERES = 1000 // mismo límite que valida el backend

/**
 * Asistente virtual flotante, igual al de la app de escritorio (AsistenteView):
 * botón de 56 px y ventana de 350 × 480 con el bot de n8n a través del backend.
 */
export default function ChatAssistant() {
  const [abierto, setAbierto] = useState(false)
  const [borrador, setBorrador] = useState('')
  const [esperando, setEsperando] = useState(false)
  const [mensajes, setMensajes] = useState<Mensaje[]>([{ id: 0, deUsuario: false, texto: BIENVENIDA }])
  const siguienteId = useRef(1)
  const conversacion = useRef<HTMLDivElement>(null)

  // Desplaza la conversación al último mensaje
  useEffect(() => {
    const el = conversacion.current
    if (el) el.scrollTop = el.scrollHeight
  }, [mensajes, abierto])

  const puedeEnviar = !esperando && borrador.trim().length > 0

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const texto = borrador.trim()
    if (!texto || esperando) return

    const idUsuario = siguienteId.current++
    const idEscribiendo = siguienteId.current++
    setMensajes((m) => [...m, { id: idUsuario, deUsuario: true, texto }, { id: idEscribiendo, deUsuario: false, texto: ESCRIBIENDO }])
    setBorrador('')
    setEsperando(true)

    let respuesta: string
    try {
      respuesta = await preguntarAsistente(texto)
    } catch (err) {
      respuesta = err instanceof ApiError ? err.message : 'Ocurrió un error inesperado. Intenta de nuevo.'
    } finally {
      setEsperando(false)
    }
    // Reemplaza «Escribiendo…» por la respuesta
    setMensajes((m) => m.map((x) => (x.id === idEscribiendo ? { ...x, texto: respuesta } : x)))
  }

  return (
    <div className="fixed bottom-[88px] right-6 z-[900] flex flex-col items-end max-sm:bottom-4 max-sm:right-4">
      {abierto && (
        <div
          role="dialog"
          aria-label="Asistente AGROSOFT"
          className="mb-3 flex h-[480px] w-[350px] max-w-[calc(100vw-32px)] animate-fade-in flex-col overflow-hidden rounded-2xl border border-[#dbe3dd] bg-white shadow-[0_20px_50px_rgba(15,23,42,0.2)] max-sm:h-[min(480px,calc(100vh-110px))]"
        >
          {/* Encabezado */}
          <div className="flex items-center gap-2.5 bg-sidebar px-4 py-3">
            <img src="/agrosoft/chatbot-mark.png" alt="" className="h-10 w-10 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold text-white">Asistente AGROSOFT</p>
              <p className="mt-0.5 text-[10px] text-white/80">Asistencia para tu gestión agrícola</p>
            </div>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              title="Cerrar asistente"
              aria-label="Cerrar asistente"
              className="flex h-[30px] w-[30px] items-center justify-center rounded-lg text-white hover:bg-white/10"
            >
              <X size={17} />
            </button>
          </div>

          {/* Conversación */}
          <div ref={conversacion} className="flex-1 overflow-y-auto bg-slate-50 px-4 pb-1.5 pt-4">
            {mensajes.map((m) => (
              <div key={m.id} className={`mb-2.5 flex ${m.deUsuario ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[266px] whitespace-pre-wrap break-words px-3 py-2.5 text-xs leading-[18px] ${
                    m.deUsuario
                      ? 'rounded-[12px_12px_3px_12px] bg-sidebar text-white'
                      : 'rounded-[12px_12px_12px_3px] border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {m.texto}
                </div>
              </div>
            ))}
          </div>

          {/* Formulario */}
          <form onSubmit={enviar} className="flex gap-2 border-t border-slate-200 bg-white p-3">
            <input
              value={borrador}
              onChange={(e) => setBorrador(e.target.value)}
              maxLength={MAX_CARACTERES}
              placeholder="Escribe tu mensaje..."
              aria-label="Mensaje para el asistente"
              className="h-[38px] min-w-0 flex-1 rounded-[9px] border border-[#dbe3dd] px-[11px] text-xs text-slate-700 outline-none focus:border-sidebar"
            />
            <button
              type="submit"
              disabled={!puedeEnviar}
              title="Enviar mensaje"
              aria-label="Enviar mensaje"
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[9px] bg-sidebar text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Botón flotante: 56 px, verde Agrosoft, sombra verde */}
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        title="Asistente virtual"
        aria-label="Asistente virtual"
        aria-expanded={abierto}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-sidebar text-white shadow-[0_10px_26px_rgba(21,115,62,0.32)] transition-colors hover:bg-sidebar-active"
      >
        {abierto ? <X size={22} /> : <Bot size={26} />}
      </button>
    </div>
  )
}
