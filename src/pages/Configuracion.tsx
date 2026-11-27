import { useState } from 'react'
import { Toast } from '../components/ui'
import { SettingRow, SettingsSection, Toggle, settingSaveBtn, settingSelect } from '../components/configuracion/settings'

const NOTIFICATIONS = [
  { key: 'incidencias', label: 'Incidencias activas', sub: 'Cuando se registre o actualice una incidencia' },
  { key: 'tratamientos', label: 'Tratamientos próximos a vencer', sub: 'Recordatorio 2 días antes del vencimiento' },
  { key: 'inventario', label: 'Inventario bajo', sub: 'Cuando un ítem baje del stock mínimo' },
  { key: 'sensores', label: 'Alertas de sensores', sub: 'Cuando una lectura esté fuera del rango' },
  { key: 'tareas', label: 'Recordatorios de tareas', sub: 'Notificación cuando venza una tarea asignada' },
  { key: 'email', label: 'Notificaciones por correo', sub: 'Recibir alertas críticas en el correo registrado' },
] as const

type NotificationKey = (typeof NOTIFICATIONS)[number]['key']

export default function Configuracion({ isAdmin }: { isAdmin: boolean }) {
  const [toast, setToast] = useState('')
  const [notif, setNotif] = useState<Record<NotificationKey, boolean>>({
    incidencias: true, tratamientos: true, inventario: true, sensores: true, tareas: false, email: true,
  })
  const [system, setSystem] = useState({ maintenance: false, backup: true, audit: true })

  const flash = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 3000) }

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
        {NOTIFICATIONS.map(n => (
          <SettingRow key={n.key} label={n.label} sub={n.sub}>
            <Toggle label={n.label} checked={notif[n.key]} onChange={v => setNotif(prev => ({ ...prev, [n.key]: v }))} />
          </SettingRow>
        ))}
        <div className="mt-2 text-right"><button onClick={() => flash('Configuración de notificaciones guardada')} className={settingSaveBtn}>Guardar</button></div>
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
