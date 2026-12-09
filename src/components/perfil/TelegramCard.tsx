import { useCallback, useEffect, useRef, useState } from 'react'
import { Copy, ExternalLink, Loader2, Send } from 'lucide-react'
import { ApiError } from '../../lib/api'
import {
  consultarTelegram,
  desvincularTelegram,
  generarCodigoTelegram,
  type CodigoTelegram,
  type EstadoTelegram,
} from '../../services/telegram'

const REVISAR_CADA_MS = 5000 // mientras hay un código vigente, se revisa si el bot ya vinculó la cuenta

const mensajeDe = (e: unknown) => (e instanceof ApiError ? e.message : 'No se pudo conectar con el servidor.')

/**
 * Tarjeta «Telegram» de Mi Perfil, igual a la de la app de escritorio: muestra si la cuenta está vinculada al bot,
 * genera el código que el bot pide (/start + código), abre el bot con el código y permite desvincular.
 * Un fallo aquí se muestra en la tarjeta y no afecta el resto del perfil.
 */
export default function TelegramCard({ onAviso }: { onAviso?: (texto: string) => void }) {
  const [estado, setEstado] = useState<EstadoTelegram | null>(null)
  const [codigo, setCodigo] = useState<CodigoTelegram | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)
  const aviso = useRef(onAviso)
  useEffect(() => { aviso.current = onAviso }, [onAviso])

  const ejecutar = useCallback(async (accion: () => Promise<void>) => {
    setOcupado(true)
    setError(null)
    try {
      await accion()
    } catch (e) {
      setError(mensajeDe(e))
    } finally {
      setOcupado(false)
    }
  }, [])

  // Estado inicial
  useEffect(() => {
    let vigente = true
    consultarTelegram()
      .then(r => { if (vigente) setEstado(r) })
      .catch(e => { if (vigente) setError(mensajeDe(e)) })
    return () => { vigente = false }
  }, [])

  // Con un código en pantalla, revisa solo si el bot ya vinculó la cuenta
  useEffect(() => {
    if (!codigo) return
    let vigente = true
    const t = window.setInterval(() => {
      consultarTelegram()
        .then(r => {
          if (!vigente || !r.vinculado || (estado?.vinculado && r.username === estado.username)) return
          setEstado(r)
          setCodigo(null)
          aviso.current?.('Telegram vinculado')
        })
        .catch(() => { /* se reintenta en la siguiente vuelta */ })
    }, REVISAR_CADA_MS)
    return () => { vigente = false; window.clearInterval(t) }
  }, [codigo, estado])

  const vinculado = estado?.vinculado === true
  const textoEstado = !estado
    ? (error ? 'No se pudo consultar' : 'Consultando…')
    : vinculado
      ? (estado.username ? `Vinculado con @${estado.username.replace(/^@/, '')}` : 'Vinculado')
      : 'Sin vincular'
  const textoBoton = codigo ? 'Generar otro código' : vinculado ? 'Vincular otro Telegram' : 'Vincular Telegram'

  const generar = () => ejecutar(async () => { setCodigo(await generarCodigoTelegram()); setCopiado(false) })

  const yaLoEnvie = () => ejecutar(async () => {
    const r = await consultarTelegram()
    setEstado(r)
    if (r.vinculado) setCodigo(null)
  })

  const desvincular = () => ejecutar(async () => {
    await desvincularTelegram()
    setEstado({ vinculado: false, username: null, vinculadoEn: null })
    setCodigo(null)
    aviso.current?.('Telegram desvinculado')
  })

  const copiar = async () => {
    if (!codigo) return
    try {
      await navigator.clipboard.writeText(`/start ${codigo.codigo}`)
      setCopiado(true)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <section className="profile-card profile-security profile-telegram">
      <div className="profile-card-head">
        <div>
          <h2>Telegram</h2>
          <p>Vincula tu cuenta con el bot de Agrosoft para recibir avisos de riego y sensores y hacerle preguntas sobre la finca.</p>
        </div>
      </div>

      <div className="profile-security-summary">
        <span><Send size={19} /></span>
        <div><strong>Bot de Telegram</strong><small>{textoEstado}</small></div>
        <div className="profile-telegram-actions">
          {vinculado && <button className="profile-secondary-button" disabled={ocupado} onClick={desvincular}>Desvincular</button>}
          <button className="profile-primary-button" disabled={ocupado} onClick={generar}>
            {ocupado ? <><Loader2 className="profile-spinner" size={15} />Un momento…</> : textoBoton}
          </button>
        </div>
      </div>

      {codigo && (
        <div className="profile-password-panel profile-telegram-code">
          <small>Tu código</small>
          <strong aria-label="Código de vinculación">{codigo.codigo}</strong>
          {codigo.enlace ? (
            <p>
              Toca «Abrir Telegram» y luego «Iniciar»: el bot recibe tu código solo y esta tarjeta se actualiza cuando quede vinculado.
              El código vence en {codigo.minutos} minutos.
            </p>
          ) : (
            <p>En Telegram, escríbele al bot de Agrosoft «/start {codigo.codigo}». El código vence en {codigo.minutos} minutos.</p>
          )}
          <div className="profile-password-actions">
            <button className="profile-secondary-button" onClick={copiar}><Copy size={14} />{copiado ? 'Copiado' : 'Copiar «/start código»'}</button>
            <button className="profile-secondary-button" disabled={ocupado} onClick={yaLoEnvie}>Ya lo envié</button>
            {codigo.enlace && (
              <a className="profile-primary-button" href={codigo.enlace} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={14} />Abrir Telegram
              </a>
            )}
          </div>
        </div>
      )}

      {error && <p className="profile-telegram-error" role="alert">{error}</p>}
    </section>
  )
}
