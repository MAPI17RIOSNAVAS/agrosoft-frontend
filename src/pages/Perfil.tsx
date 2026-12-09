import { useEffect, useRef, useState } from 'react'
import { Camera, CheckCircle2, Loader2, Lock, ShieldCheck, Trash2 } from 'lucide-react'
import '../styles/perfil.css'
import type { Role } from '../data/mock'
import { ROL_LABEL } from '../data/usuarios'
import { Chip, PasswordField, ReadonlyField, TextField } from '../components/perfil/fields'
import PhotoModal from '../components/perfil/PhotoModal'
import TelegramCard from '../components/perfil/TelegramCard'

export interface ProfileData {
  nombre: string
  apellido: string
  correo: string
  telefono: string
  identificacion: string
  rol: Role
  avatar?: string
}

type ProfileForm = Pick<ProfileData, 'nombre' | 'apellido' | 'correo' | 'telefono'>

interface PerfilProps {
  profile: ProfileData
  /** Guarda en el servidor; si falla lanza el error. */
  onSave: (values: ProfileForm) => Promise<void>
  onPhotoChange: (photo: string | null) => Promise<void>
  onChangePassword: (current: string, next: string) => Promise<unknown>
}

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Perfil({ profile, onSave, onPhotoChange, onChangePassword }: PerfilProps) {
  const initial: ProfileForm = { nombre: profile.nombre, apellido: profile.apellido, correo: profile.correo, telefono: profile.telefono }
  const [saved, setSaved] = useState(initial)
  const [form, setForm] = useState(initial)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [securityOpen, setSecurityOpen] = useState(false)
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' })
  const [show, setShow] = useState({ current: false, next: false, confirm: false })
  const [updatingPassword, setUpdatingPassword] = useState(false)
  const [photoOpen, setPhotoOpen] = useState(false)
  const [leaveDialog, setLeaveDialog] = useState(false)
  const pendingTarget = useRef<HTMLElement | null>(null)

  const dirty = JSON.stringify(form) !== JSON.stringify(saved)
  const errors = {
    nombre: !form.nombre.trim() ? 'El nombre es obligatorio.' : '',
    apellido: !form.apellido.trim() ? 'El apellido es obligatorio.' : '',
    correo: !form.correo.trim() ? 'El correo es obligatorio.' : !EMAIL_RX.test(form.correo) ? 'Ingresa un correo válido.' : '',
    telefono: !form.telefono.replace(/\D/g, '') ? 'El teléfono es obligatorio.' : '',
  }
  const hasErrors = Object.values(errors).some(Boolean)
  const passwordValid = Boolean(passwords.current && passwords.next) && passwords.confirm === passwords.next

  // Con cambios sin guardar: avisa al cerrar la pestaña y al pulsar cualquier botón/enlace fuera del perfil.
  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => { if (!dirty) return; e.preventDefault(); e.returnValue = '' }
    const capture = (e: MouseEvent) => {
      if (!dirty) return
      const target = e.target as HTMLElement
      if (target.closest('.profile-page') || !target.closest('button,a')) return
      e.preventDefault()
      e.stopPropagation()
      pendingTarget.current = target.closest('button,a') as HTMLElement
      setLeaveDialog(true)
    }
    window.addEventListener('beforeunload', beforeUnload)
    document.addEventListener('click', capture, true)
    return () => { window.removeEventListener('beforeunload', beforeUnload); document.removeEventListener('click', capture, true) }
  }, [dirty])

  const flash = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2800) }
  const discard = () => { setForm(saved); setEditing(false) }

  const saveProfile = async () => {
    if (!dirty || hasErrors) return
    setSaving(true)
    try {
      await onSave(form)
      setSaved(form)
      setEditing(false)
      flash('Cambios guardados')
    } catch (e) {
      flash(e instanceof Error ? e.message : 'No se pudo guardar el perfil.')
    }
    setSaving(false)
  }

  const updatePassword = async () => {
    if (!passwordValid) return
    setUpdatingPassword(true)
    try {
      await onChangePassword(passwords.current, passwords.next)
      setSecurityOpen(false)
      setPasswords({ current: '', next: '', confirm: '' })
      flash('Contraseña actualizada')
    } catch (e) {
      flash(e instanceof Error ? e.message : 'No se pudo cambiar la contraseña.')
    }
    setUpdatingPassword(false)
  }

  const confirmLeave = () => {
    setLeaveDialog(false)
    setForm(saved)
    setEditing(false)
    const target = pendingTarget.current
    pendingTarget.current = null
    window.setTimeout(() => target?.click(), 0)
  }

  const photo = profile.avatar ?? null
  const initials = `${saved.nombre[0] ?? ''}${saved.apellido[0] ?? ''}`
  const toggle = (key: keyof typeof show) => () => setShow(s => ({ ...s, [key]: !s[key] }))
  const setPassword = (key: keyof typeof passwords) => (value: string) => setPasswords(p => ({ ...p, [key]: value }))

  return (
    <div className="profile-page">
      {toast && <div className="profile-toast"><CheckCircle2 size={16} />{toast}</div>}

      <div className="profile-layout">
        <aside className="profile-card profile-identity">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">{photo ? <img src={photo} alt="Foto de perfil" /> : <span>{initials}</span>}</div>
            <button onClick={() => setPhotoOpen(true)} className="profile-camera-button" aria-label="Cambiar foto"><Camera size={15} /></button>
          </div>
          <h2>{saved.nombre} {saved.apellido}</h2>
          <p>{saved.correo}</p>
          <small className="profile-photo-help">JPG o PNG, máximo 2 MB</small>
          {photo && <button onClick={() => { onPhotoChange(null); flash('Foto eliminada') }} className="profile-text-button"><Trash2 size={12} />Quitar foto</button>}
          <div className="profile-divider" />
          <section className="profile-account">
            <h3>Datos de la cuenta</h3>
            <ReadonlyField label="Identificación" value={profile.identificacion} />
            <ReadonlyField label="Rol" value={ROL_LABEL[profile.rol]} />
            <p>Lo asigna el administrador.</p>
          </section>
          <div className="profile-divider" />
          <div className="profile-bottom-chips"><Chip>{ROL_LABEL[profile.rol]}</Chip><Chip>Activo</Chip></div>
        </aside>

        <main className="profile-main">
          <section className="profile-card profile-personal">
            <div className="profile-card-head">
              <div><h2>Datos personales</h2><p>Esta información se usa en tus reportes y notificaciones.</p></div>
              {!editing && <button className="profile-secondary-button" onClick={() => setEditing(true)}>Editar</button>}
            </div>
            <div className="profile-form-grid">
              <TextField label="Nombre" required value={form.nombre} disabled={!editing} error={editing ? errors.nombre : ''} onChange={v => setForm(f => ({ ...f, nombre: v }))} />
              <TextField label="Apellido" required value={form.apellido} disabled={!editing} error={editing ? errors.apellido : ''} onChange={v => setForm(f => ({ ...f, apellido: v }))} />
              <TextField label="Correo electrónico" required type="email" value={form.correo} disabled={!editing} error={editing ? errors.correo : ''} onChange={v => setForm(f => ({ ...f, correo: v }))} />
              <TextField label="Teléfono" required value={form.telefono} disabled={!editing} error={editing ? errors.telefono : ''} prefix="+57" onChange={v => setForm(f => ({ ...f, telefono: v }))} />
            </div>
            {editing && (
              <div className={`profile-save-bar ${dirty ? 'is-dirty' : ''}`}>
                <button onClick={discard} className="profile-discard-button">Descartar</button>
                <button disabled={!dirty || hasErrors || saving} onClick={saveProfile} className="profile-primary-button">
                  {saving ? <><Loader2 className="profile-spinner" size={15} />Guardando…</> : 'Guardar cambios'}
                </button>
              </div>
            )}
          </section>

          <section className="profile-card profile-security">
            <div className="profile-card-head"><div><h2>Seguridad</h2><p>Protege el acceso a tu cuenta de AgroSoft.</p></div></div>
            <div className="profile-security-summary">
              <span><Lock size={19} /></span>
              <div><strong>Contraseña</strong><small>Última modificación: hace 30 días</small></div>
              <button className="profile-secondary-button" onClick={() => setSecurityOpen(v => !v)}>{securityOpen ? 'Cerrar' : 'Cambiar contraseña'}</button>
            </div>
            {securityOpen && (
              <div className="profile-password-panel">
                <PasswordField label="Contraseña actual" value={passwords.current} visible={show.current} onToggle={toggle('current')} onChange={setPassword('current')} />
                <PasswordField label="Nueva contraseña" value={passwords.next} visible={show.next} onToggle={toggle('next')} onChange={setPassword('next')} />
                <PasswordField label="Confirmar nueva contraseña" value={passwords.confirm} visible={show.confirm} onToggle={toggle('confirm')} onChange={setPassword('confirm')} error={passwords.confirm && passwords.confirm !== passwords.next ? 'Las contraseñas no coinciden.' : ''} />
                <div className="profile-password-actions">
                  <button className="profile-secondary-button" onClick={() => { setSecurityOpen(false); setPasswords({ current: '', next: '', confirm: '' }) }}>Cancelar</button>
                  <button disabled={!passwordValid || updatingPassword} className="profile-primary-button" onClick={updatePassword}>
                    {updatingPassword ? <><Loader2 className="profile-spinner" size={15} />Actualizando…</> : 'Actualizar contraseña'}
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Telegram: no está en el prototipo de Figma; igual a la tarjeta del escritorio, para obtener el código del bot */}
          <TelegramCard onAviso={flash} />
        </main>
      </div>

      {photoOpen && (
        <PhotoModal
          initials={initials}
          current={photo}
          onClose={() => setPhotoOpen(false)}
          onSave={async value => {
            try { await onPhotoChange(value); setPhotoOpen(false); flash('Foto actualizada') } catch (e) { flash(e instanceof Error ? e.message : 'No se pudo guardar la foto.') }
          }}
        />
      )}

      {leaveDialog && (
        <div className="profile-modal-overlay">
          <div className="profile-leave-dialog" role="dialog" aria-modal="true">
            <span><ShieldCheck size={24} /></span>
            <h2>Tienes cambios sin guardar</h2>
            <p>Si sales ahora, perderás los cambios realizados en tus datos personales.</p>
            <div>
              <button className="profile-secondary-button" onClick={() => { setLeaveDialog(false); pendingTarget.current = null }}>Continuar editando</button>
              <button className="profile-primary-button" onClick={confirmLeave}>Salir sin guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
