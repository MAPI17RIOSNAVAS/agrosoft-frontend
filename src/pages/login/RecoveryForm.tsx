import { useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Mail } from 'lucide-react'
import { BackButton, Button, ErrorMessage, TextInput } from '../../components/ui'
import { forgotPassword } from '../../services/auth'

interface RecoveryFormProps {
  onBack: () => void
}

/** Recuperación de contraseña: formulario y confirmación de envío. */
export default function RecoveryForm({ onBack }: RecoveryFormProps) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await forgotPassword(email.trim().toLowerCase())
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar el correo.')
    }
    setLoading(false)
  }

  if (sent) {
    return (
      <div className="animate-fade-in text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-brand-100">
          <CheckCircle2 size={32} color="#16a34a" />
        </div>
        <h2 className="mb-1.5 font-display text-[26px] font-extrabold tracking-[-0.02em] text-slate-900">¡Correo enviado!</h2>
        <p className="mb-7 text-sm text-slate-500">
          Enviamos un enlace a <strong>{email}</strong>. Revisa tu bandeja de entrada y la carpeta de spam.
        </p>
        <Button onClick={onBack}>Volver al inicio de sesión</Button>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <BackButton onClick={onBack}>Volver</BackButton>
      <div className="mb-7">
        <h2 className="mb-1.5 font-display text-[26px] font-extrabold tracking-[-0.02em] text-slate-900">Recuperar contraseña</h2>
        <p className="m-0 text-sm text-slate-500">Ingresa tu correo y recibirás un enlace para recuperar tu cuenta</p>
      </div>
      <form onSubmit={handleSubmit}>
        <TextInput
          label="Correo electrónico"
          icon={<Mail size={15} color="#94a3b8" />}
          type="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="correo@agrosoft.co"
        />
        <p className="-mt-[7px] mb-[17px] text-[11.5px] leading-normal text-slate-500">Revisa tu bandeja de entrada y la carpeta de spam.</p>
        {error && <ErrorMessage message={error} />}
        <Button type="submit" disabled={loading}>{loading ? 'Enviando...' : 'Enviar enlace'}</Button>
      </form>
    </div>
  )
}
