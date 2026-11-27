import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { BookOpen, CheckCircle2, Hash, ImagePlus, Lock, Mail, Phone, Shield, User } from 'lucide-react'
import { BackButton, Button, ErrorMessage, PasswordInput, SelectInput, Spinner, TextInput } from '../../components/ui'

export interface RegisterData {
  nombre: string
  apellido: string
  correo: string
  telefono: string
  identificacion: string
  rol: string
  password: string
  programaFormacion?: string
  idFicha?: string
  avatar?: string
}

interface RegisterFormProps {
  onBack: () => void
  /** Crea la cuenta y envía el código. Devuelve el mensaje de error, o null si salió bien (el padre pasa a verificar el correo). */
  onSubmit: (data: RegisterData) => Promise<string | null>
}

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ICON = { size: 15, color: '#94a3b8' }

export default function RegisterForm({ onBack, onSubmit }: RegisterFormProps) {
  const [f, setF] = useState({
    nombre: '', apellido: '', correo: '', telefono: '', identificacion: '',
    rol: 'aprendiz', programa: '', ficha: '', pass: '', pass2: '',
  })
  const [avatar, setAvatar] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const set = (key: keyof typeof f) => (e: { target: { value: string } }) => {
    setF(prev => ({ ...prev, [key]: e.target.value }))
    if (key === 'pass' || key === 'pass2') setError('')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!f.nombre.trim()) return setError('El nombre es obligatorio.')
    if (!f.apellido.trim()) return setError('El apellido es obligatorio.')
    if (!EMAIL_RX.test(f.correo)) return setError('El correo no tiene un formato válido.')
    if (f.telefono && !/^\d{7,15}$/.test(f.telefono.replace(/\s/g, ''))) return setError('El teléfono solo debe contener dígitos (7–15 caracteres).')
    if (f.identificacion && !/^\d{5,15}$/.test(f.identificacion.replace(/\s/g, ''))) return setError('La identificación solo debe contener dígitos (5–15 caracteres).')
    if (f.pass.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.')
    if (!/[A-Z]/.test(f.pass)) return setError('La contraseña debe incluir al menos una letra mayúscula.')
    if (!/[0-9]/.test(f.pass)) return setError('La contraseña debe incluir al menos un número.')
    if (f.pass !== f.pass2) return setError('Las contraseñas no coinciden.')
    setLoading(true)
    const problem = await onSubmit({
      nombre: f.nombre.trim(), apellido: f.apellido.trim(), correo: f.correo.trim().toLowerCase(),
      telefono: f.telefono, identificacion: f.identificacion, rol: f.rol, password: f.pass,
      programaFormacion: f.programa.trim() || undefined,
      idFicha: f.ficha.trim() || undefined,
      avatar: avatar ?? undefined,
    })
    setLoading(false)
    if (problem) setError(problem)
  }

  const onFile = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setAvatar(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  return (
    <div className="animate-fade-in">
      <BackButton onClick={onBack}>Volver al inicio de sesión</BackButton>

      <div className="mb-7 flex items-center justify-between gap-8 max-sm:flex-col max-sm:items-start max-sm:gap-4">
        <div>
          <h2 className="mb-1.5 font-display text-[26px] font-extrabold tracking-[-0.02em] text-slate-900">Crear cuenta</h2>
          <p className="m-0 text-sm text-slate-500">Completa el formulario para solicitar acceso</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <div
            onClick={() => fileRef.current?.click()}
            className={`flex size-[58px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-[1.5px] border-dashed border-emerald-500 transition-colors hover:border-brand-700 ${avatar ? 'bg-transparent' : 'bg-white'}`}
          >
            {avatar ? (
              <img src={avatar} alt="Foto" className="size-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1">
                <ImagePlus size={16} color="#10b981" />
                <span className="text-[9px] leading-none text-slate-500">Foto</span>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
          <div className="w-28 text-xs leading-[1.45] text-slate-400">
            {avatar ? (
              <button type="button" onClick={() => setAvatar(null)} className="border-0 bg-transparent p-0 text-left text-xs text-slate-500">
                Cambiar o eliminar foto
              </button>
            ) : 'Sube una foto de perfil opcional'}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-x-3.5 max-sm:grid-cols-1">
          <TextInput label="Nombre" icon={<User {...ICON} />} required value={f.nombre} onChange={set('nombre')} placeholder="Tu nombre" />
          <TextInput label="Apellido" icon={<User {...ICON} />} required value={f.apellido} onChange={set('apellido')} placeholder="Tu apellido" />
          <TextInput label="Identificación" icon={<Shield {...ICON} />} value={f.identificacion} onChange={set('identificacion')} placeholder="Número de cédula o documento" />
          <TextInput label="Teléfono" icon={<Phone {...ICON} />} value={f.telefono} onChange={set('telefono')} placeholder="300 000 0000" />
        </div>

        <TextInput label="Correo electrónico" icon={<Mail {...ICON} />} type="email" required value={f.correo} onChange={set('correo')} placeholder="correo@ejemplo.com" />

        <SelectInput label="Rol solicitado" icon={<Shield {...ICON} />} value={f.rol} onChange={set('rol')}>
          <option value="aprendiz">Aprendiz</option>
          <option value="productor">Encargado técnico</option>
        </SelectInput>

        <div className="grid grid-cols-2 gap-x-3.5 max-sm:grid-cols-1">
          <SelectInput label="Programa de formación" icon={<BookOpen {...ICON} />} value={f.programa} onChange={set('programa')}>
            <option value="" disabled>Seleccionar programa</option>
            <option value="Análisis y desarrollo de software">Análisis y desarrollo de software</option>
            <option value="Agricultores">Agricultores</option>
          </SelectInput>
          <TextInput label="ID de ficha" icon={<Hash {...ICON} />} value={f.ficha} onChange={set('ficha')} placeholder="Número de ficha SENA" />
          <PasswordInput label="Contraseña" icon={<Lock {...ICON} />} required value={f.pass} onChange={set('pass')} placeholder="Mín. 8 caracteres, 1 mayúscula, 1 número" />
          <PasswordInput label="Confirmar contraseña" icon={<Lock {...ICON} />} toggle={false} required value={f.pass2} onChange={set('pass2')} placeholder="Repite la contraseña" />
        </div>

        {error && <ErrorMessage message={error} />}

        <div className="mb-4 flex items-start gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2.5 text-xs text-brand-700">
          <CheckCircle2 size={14} className="mt-px shrink-0" />
          Tu solicitud será revisada por un administrador antes de activar el acceso.
        </div>

        <Button type="submit" variant="deep" disabled={loading}>
          {loading ? <span className="flex items-center justify-center gap-2"><Spinner />Procesando...</span> : 'Crear cuenta'}
        </Button>
      </form>
    </div>
  )
}
