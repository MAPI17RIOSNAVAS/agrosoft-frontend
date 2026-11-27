import { useEffect, useRef, useState } from 'react'
import type { ClipboardEvent, FormEvent, KeyboardEvent } from 'react'
import { Mail } from 'lucide-react'
import { BackButton, Button, ErrorMessage, LinkButton, Spinner } from '../../components/ui'

interface VerifyEmailFormProps {
  email: string
  onBack: () => void
  /** Valida el código en el servidor. Devuelve el mensaje de error, o null si quedó verificado. */
  onVerify: (code: string) => Promise<string | null>
  /** Pide un código nuevo. Devuelve el mensaje de error, o null si se envió. */
  onResend: () => Promise<string | null>
}

const CODE_LENGTH = 6
const CODE_SECONDS = 600

export default function VerifyEmailForm({ email, onBack, onVerify, onResend }: VerifyEmailFormProps) {
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [error, setError] = useState('')
  const [seconds, setSeconds] = useState(CODE_SECONDS)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const refs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (seconds <= 0) return
    const timer = window.setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [seconds])

  const domain = email.includes('@') ? `@${email.split('@').pop()}` : email.slice(-4)
  const masked = `•••••••${domain}`
  const countdown = seconds === CODE_SECONDS ? '10 min' : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} min`
  const ready = code.every(Boolean) && seconds > 0

  // Pegar el código completo desde el correo
  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, CODE_LENGTH)
    if (!text) return
    e.preventDefault()
    setCode(Array.from({ length: CODE_LENGTH }, (_, i) => text[i] ?? ''))
    setError('')
    refs.current[Math.min(text.length, CODE_LENGTH - 1)]?.focus()
  }

  const handleChange = (index: number, value: string) => {
    const char = value.replace(/[^a-zA-Z0-9]/g, '').slice(-1).toUpperCase()
    setCode(current => current.map((c, i) => (i === index ? char : c)))
    setError('')
    if (char && index < CODE_LENGTH - 1) refs.current[index + 1]?.focus()
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) refs.current[index - 1]?.focus()
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (seconds <= 0) return setError('El código venció. Solicita uno nuevo.')
    if (code.some(c => !c)) return setError('Ingresa el código completo de 6 caracteres.')
    setLoading(true)
    const problem = await onVerify(code.join(''))
    setLoading(false)
    if (problem) setError(problem)
  }

  const resend = async () => {
    setError('')
    const problem = await onResend()
    if (problem) return setError(problem)
    setCode(Array(CODE_LENGTH).fill(''))
    setSeconds(CODE_SECONDS)
    setSent(true)
    window.setTimeout(() => refs.current[0]?.focus(), 0)
  }

  return (
    <div className="animate-fade-in">
      <BackButton onClick={onBack}>Volver a crear cuenta</BackButton>
      <div className="mx-auto mb-5 mt-1 flex size-16 items-center justify-center rounded-full bg-brand-100">
        <Mail size={29} color="#16a34a" />
      </div>
      <h2 className="mb-1.5 text-center font-display text-[26px] font-extrabold tracking-[-0.02em] text-slate-900">Verifica tu correo</h2>
      <p className="mx-auto mb-6 mt-2 max-w-[390px] text-center text-sm leading-[1.65] text-slate-500">
        Enviamos un código de 6 caracteres a <strong className="text-slate-700">{masked}</strong>. Es de un solo uso.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="mb-4 grid grid-cols-[repeat(6,minmax(44px,1fr))] gap-[9px]">
          {code.map((char, index) => (
            <input
              key={index}
              ref={el => { refs.current[index] = el }}
              value={char}
              onChange={e => handleChange(index, e.target.value)}
              onKeyDown={e => handleKeyDown(index, e)}
              onPaste={handlePaste}
              inputMode="text"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              aria-label={`Carácter ${index + 1} del código`}
              className={`h-[54px] w-full rounded-[10px] border-[1.5px] bg-white p-0 text-center font-display text-xl font-extrabold text-slate-800 outline-none ${
                error ? 'border-red-600' : char ? 'border-brand-600 shadow-[0_0_0_3px_rgba(22,163,74,0.07)]' : 'border-[#dbe2e8]'
              }`}
            />
          ))}
        </div>

        <div className={`mb-[18px] text-center text-xs font-semibold ${seconds > 0 ? 'text-slate-500' : 'text-red-600'}`}>
          {seconds > 0 ? <>El código vence en <strong>{countdown}</strong></> : 'El código venció'}
        </div>

        {sent && !error && <div role="status" className="mb-3 text-center text-xs font-semibold text-green-700">Te enviamos un código nuevo. Revisa también la carpeta de spam.</div>}
        {error && <ErrorMessage message={error} />}

        <Button type="submit" disabled={!ready || loading}>
          {loading ? <span className="flex items-center justify-center gap-2"><Spinner />Verificando...</span> : 'Verificar'}
        </Button>

        <div className="mt-[18px] text-center text-xs text-slate-500">
          ¿No recibiste el código? <LinkButton onClick={resend} className="text-xs">Reenviar correo</LinkButton>
        </div>
      </form>
    </div>
  )
}
