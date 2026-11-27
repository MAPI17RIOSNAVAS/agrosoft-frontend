import { useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Lock } from 'lucide-react'
import { Button, ErrorMessage, PasswordInput } from '../../components/ui'
import { resetPassword } from '../../services/auth'

interface ResetPasswordFormProps {
  /** Token del enlace que llegó al correo. */
  token: string
  /** Vuelve al inicio de sesión (también limpia la URL del enlace). */
  onDone: () => void
}

/** Pantalla a la que lleva el enlace del correo: define la nueva contraseña. */
export default function ResetPasswordForm({ token, onDone }: ResetPasswordFormProps) {
  const [pass, setPass] = useState('')
  const [pass2, setPass2] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!token) return setError('El enlace no es válido. Solicita uno nuevo desde "¿Olvidaste tu contraseña?".')
    if (pass.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.')
    if (!/[A-Z]/.test(pass)) return setError('La contraseña debe incluir al menos una letra mayúscula.')
    if (!/[0-9]/.test(pass)) return setError('La contraseña debe incluir al menos un número.')
    if (pass !== pass2) return setError('Las contraseñas no coinciden.')
    setLoading(true)
    try {
      await resetPassword(token, pass)
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo restablecer la contraseña.')
    }
    setLoading(false)
  }

  if (done) {
    return (
      <div className="animate-fade-in text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-brand-100">
          <CheckCircle2 size={32} color="#16a34a" />
        </div>
        <h2 className="mb-1.5 font-display text-[26px] font-extrabold tracking-[-0.02em] text-slate-900">¡Contraseña actualizada!</h2>
        <p className="mb-7 text-sm text-slate-500">Ya puedes iniciar sesión con tu nueva contraseña.</p>
        <Button onClick={onDone}>Ir a iniciar sesión</Button>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-7">
        <h2 className="mb-1.5 font-display text-[26px] font-extrabold tracking-[-0.02em] text-slate-900">Nueva contraseña</h2>
        <p className="m-0 text-sm text-slate-500">Escribe la nueva contraseña de tu cuenta.</p>
      </div>
      <form onSubmit={handleSubmit}>
        <PasswordInput label="Nueva contraseña" icon={<Lock size={15} color="#94a3b8" />} required value={pass} onChange={e => { setPass(e.target.value); setError('') }} placeholder="Mínimo 8 caracteres" />
        <PasswordInput label="Confirmar contraseña" icon={<Lock size={15} color="#94a3b8" />} required value={pass2} onChange={e => { setPass2(e.target.value); setError('') }} placeholder="Repite la contraseña" />
        <p className="-mt-[7px] mb-[17px] text-[11.5px] leading-normal text-slate-500">Al menos 8 caracteres, una mayúscula y un número.</p>
        {error && <ErrorMessage message={error} />}
        <Button type="submit" disabled={loading}>{loading ? 'Guardando...' : 'Restablecer contraseña'}</Button>
        <div className="mt-4 text-center">
          <button type="button" onClick={onDone} className="cursor-pointer border-0 bg-transparent text-xs font-semibold text-slate-500">Volver al inicio de sesión</button>
        </div>
      </form>
    </div>
  )
}
