import { useState } from 'react'
import type { FormEvent } from 'react'
import { ChevronRight, Lock, Mail } from 'lucide-react'
import { Button, Divider, ErrorMessage, LinkButton, PasswordInput, Spinner, TextInput } from '../../components/ui'

interface LoginFormProps {
  onLogin: (correo: string, password: string) => Promise<boolean>
  onRecovery: () => void
  onRegister: () => void
  /** Aviso de éxito, por ejemplo tras verificar el correo. */
  notice?: string
}

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginForm({ onLogin, onRecovery, onRegister, notice }: LoginFormProps) {
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!correo.trim()) return setError('Ingresa tu correo electrónico.')
    if (!password) return setError('Ingresa tu contraseña.')
    if (!EMAIL_RX.test(correo)) return setError('El formato del correo no es válido.')
    setLoading(true)
    try {
      const ok = await onLogin(correo.trim().toLowerCase(), password)
      if (!ok) setError('Correo o contraseña incorrectos. Verifica tus datos e intenta de nuevo.')
      else return
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.')
    }
    setLoading(false)
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h2 className="mb-1.5 font-display text-[26px] font-extrabold tracking-[-0.02em] text-slate-900">Iniciar sesión</h2>
        <p className="m-0 text-sm text-slate-500">Accede a tu cuenta de AGROSOFT</p>
      </div>

      {notice && <div role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-xs font-semibold text-green-700">{notice}</div>}

      <form onSubmit={handleSubmit}>
        <TextInput
          label="Correo electrónico"
          icon={<Mail size={15} color="#94a3b8" />}
          type="email"
          required
          value={correo}
          onChange={e => { setCorreo(e.target.value); setError('') }}
          placeholder="correo@agrosoft.co"
        />
        <PasswordInput
          label="Contraseña"
          icon={<Lock size={15} color="#94a3b8" />}
          required
          value={password}
          onChange={e => { setPassword(e.target.value); setError('') }}
          placeholder="••••••••"
        />

        <div className="mb-5 flex items-center justify-between">
          <label className="flex cursor-pointer select-none items-center gap-2 text-[13px] text-slate-600">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="size-3.5 accent-brand-600" />
            Recordarme
          </label>
          <LinkButton onClick={onRecovery} className="font-semibold">¿Olvidaste tu contraseña?</LinkButton>
        </div>

        {error && <ErrorMessage message={error} />}

        <Button type="submit" disabled={loading}>
          <span className="flex items-center justify-center gap-2">
            {loading ? <><Spinner />Iniciando...</> : <>Iniciar sesión <ChevronRight size={16} /></>}
          </span>
        </Button>
      </form>

      <Divider />
      <p className="text-center text-[13px] text-slate-500">
        ¿No tienes cuenta? <LinkButton onClick={onRegister}>Regístrate aquí</LinkButton>
      </p>
    </div>
  )
}
