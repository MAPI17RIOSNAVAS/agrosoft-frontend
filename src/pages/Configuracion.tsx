import { useEffect, useState } from 'react'
import { Toast } from '../components/ui'
import { loadPreferences, savePreferences, type NotificationCategory } from '../services/notificaciones'
import { SettingRow, SettingsSection, Toggle, settingSaveBtn, settingSelect } from '../components/configuracion/settings'

export default function Configuracion({ isAdmin }: { isAdmin: boolean }) {
  const [toast, setToast] = useState('')
  const [categories, setCategories] = useState<NotificationCategory[]>([])
  const [notifState, setNotifState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [savingNotif, setSavingNotif] = useState(false)
  const [system, setSystem] = useState({ maintenance: false, backup: true, audit: true })

  const flash = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 3000) }

  useEffect(() => {
    let cancelled = false
    loadPreferences()
      .then(loaded => { if (!cancelled) { setCategories(loaded); setNotifState('ready') } })
      .catch(() => { if (!cancelled) setNotifState('error') })
    return () => { cancelled = true }
  }, [])

  const saveNotifications = async () => {
    setSavingNotif(true)
    try {
      setCategories(await savePreferences(categories.filter(c => !c.activa).map(c => c.clave)))
      flash('Configuración de notificaciones guardada')
    } catch (e) {
      flash(e instanceof Error ? e.message : 'No se pudo guardar la configuración de notificaciones')
    } finally {
      setSavingNotif(false)
    }
  }

  return (
    <div className="mx-auto max-w-[760px]">
      <Toast message={toast} />

      <SettingsSection title="Preferencias del sistema">
        <SettingRow label="Idioma" sub="Idioma de la interfaz">
          <select aria-label="Idioma" className={settingSelect}><option>Español (Colombia)</option><option>English</option></select>
        </SettingRow>
        <SettingRow label="Zona horaria" sub="Hora local del sistema">
          <select aria-label="Zona horaria" className={settingSelect}><option>América/Bogotá (UTC-5)</option></select>
        </SettingRow>
        <SettingRow label="Formato de fecha" sub="Cómo se muestran las fechas">
          <select aria-label="Formato de fecha" className={settingSelect}><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select>
        </SettingRow>
        <div className="mt-2 text-right"><button onClick={() => flash('Preferencias guardadas')} className={settingSaveBtn}>Guardar preferencias</button></div>
      </SettingsSection>

      <SettingsSection title="Notificaciones">
        <p className="mb-4 mt-0 text-[13px] text-[#9FA1A2]">Elige qué alertas deseas recibir en el sistema.</p>
        {notifState === 'loading' && <p className="m-0 py-3 text-[13px] text-[#9FA1A2]">Cargando…</p>}
        {notifState === 'error' && <p role="alert" className="m-0 py-3 text-[13px] text-red-600">No se pudieron cargar tus preferencias de notificación.</p>}
        {categories.map(c => (
          <SettingRow key={c.clave} label={c.titulo} sub={c.descripcion}>
            <Toggle label={c.titulo} checked={c.activa} onChange={v => setCategories(prev => prev.map(x => (x.clave === c.clave ? { ...x, activa: v } : x)))} />
          </SettingRow>
        ))}
        <div className="mt-2 text-right"><button onClick={saveNotifications} disabled={notifState !== 'ready' || savingNotif} className={`${settingSaveBtn} disabled:opacity-50`}>{savingNotif ? 'Guardando…' : 'Guardar'}</button></div>
      </SettingsSection>

      {isAdmin && (
        <SettingsSection title="Configuración del sistema">
          <SettingRow label="Mantenimiento" sub="Activar modo de mantenimiento (usuarios no podrán ingresar)">
            <Toggle label="Mantenimiento" checked={system.maintenance} onChange={v => setSystem(s => ({ ...s, maintenance: v }))} />
          </SettingRow>
          <SettingRow label="Respaldo automático" sub="Copia de seguridad diaria a las 02:00 AM">
            <Toggle label="Respaldo automático" checked={system.backup} onChange={v => setSystem(s => ({ ...s, backup: v }))} />
          </SettingRow>
          <SettingRow label="Registros de auditoría" sub="Mantener historial de acciones de usuarios">
            <Toggle label="Registros de auditoría" checked={system.audit} onChange={v => setSystem(s => ({ ...s, audit: v }))} />
          </SettingRow>
          <div className="mt-2 text-right"><button onClick={() => flash('Configuración del sistema guardada')} className={settingSaveBtn}>Guardar</button></div>
        </SettingsSection>
      )}
    </div>
  )
}
