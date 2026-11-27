import { useState } from 'react'
import { Info, Radio } from 'lucide-react'
import type { IotConfig, LiveSensor } from '../../data/sensores'
import { formatDateTime, testBroker, type ConfigInput } from '../../services/sensores'
import { RegisterField, Switch } from './parts'

interface ConnectionScreenProps {
  config: IotConfig | null
  lotes: { id: string; nombre: string; unidad: string }[]
  sublotes: { id: string; nombre: string; loteId: string }[]
  sensors: LiveSensor[]
  canManage: boolean
  onCancel: () => void
  /** Guarda la conexión en el backend; si falla lanza el error. */
  onSave: (input: ConfigInput) => Promise<void>
}

export default function ConnectionScreen({ config, lotes, sublotes, sensors, canManage, onCancel, onSave }: ConnectionScreenProps) {
  const [form, setForm] = useState(() => ({
    name: config?.name ?? '',
    protocol: config?.protocol ?? 'MQTT',
    server: config?.server ?? '',
    port: config?.port ?? 1883,
    prefix: config?.prefix ?? '',
    loteId: lotes.find(l => l.nombre === config?.lot)?.id ?? '',
    subloteId: sublotes.find(s => s.nombre === config?.sublot)?.id ?? '',
    defaultTopics: config?.defaultTopics ?? '',
    customTopics: config?.customTopics ?? '',
    username: config?.username ?? '',
    password: '',
    active: config?.active ?? true,
    discovery: config?.discovery ?? false,
  }))
  const [test, setTest] = useState<{ ok: boolean; message: string } | null>(null)
  const [testing, setTesting] = useState(false)
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const update = (key: keyof typeof form, value: string | number | boolean) => setForm(f => ({ ...f, [key]: value }))

  const lotSublots = sublotes.filter(s => s.loteId === form.loteId)
  const connected = sensors.filter(s => s.status !== 'offline').length
  const lastMessage = sensors.map(s => s.lastMeasurement).filter((d): d is string => Boolean(d)).sort().pop()

  const runTest = async () => {
    if (!form.server.trim()) return setTest({ ok: false, message: 'Escribe la dirección del broker.' })
    setTesting(true)
    try {
      const res = await testBroker(form.server.trim(), form.port)
      setTest({ ok: res.ok, message: res.mensaje })
    } catch (e) {
      setTest({ ok: false, message: e instanceof Error ? e.message : 'No se pudo probar la conexión.' })
    }
    setTesting(false)
  }

  const save = async () => {
    if (!form.name.trim() || !form.server.trim()) return setNotice({ ok: false, message: 'El nombre y el servidor son obligatorios.' })
    setBusy(true)
    setNotice(null)
    try {
      await onSave({ ...form, id: config?.id })
      setNotice({ ok: true, message: 'Conexión guardada correctamente.' })
      setForm(f => ({ ...f, password: '' }))
    } catch (e) {
      setNotice({ ok: false, message: e instanceof Error ? e.message : 'No se pudo guardar la conexión.' })
    }
    setBusy(false)
  }

  return (
    <div className="sensor-connection-layout">
      <div>
        <section className="iot-panel sensor-connection-card">
          <h2>Conexión global</h2>
          <div className="sensor-register-grid">
            <RegisterField label="Nombre" required><input required value={form.name} onChange={e => update('name', e.target.value)} placeholder="Ej.: Invernadero 4.0" /></RegisterField>
            <RegisterField label="Protocolo" required>
              <select value={form.protocol} onChange={e => update('protocol', e.target.value)}><option>MQTT</option><option>HTTP</option></select>
            </RegisterField>
            <RegisterField label="Servidor (broker)" required>
              <input required value={form.server} onChange={e => update('server', e.target.value)} placeholder="Ej.: 192.168.1.10" />
              <div className="sensor-register-help" style={{ color: '#2f6b3f' }}>Dirección del broker en la red local.</div>
            </RegisterField>
            <RegisterField label="Puerto" required><input required type="number" min="1" max="65535" value={form.port} onChange={e => update('port', Number(e.target.value))} /></RegisterField>
            <RegisterField label="Prefijo de tópicos" optional><input value={form.prefix} onChange={e => update('prefix', e.target.value)} placeholder="Ej.: agrosoft/invernadero/" /></RegisterField>
            <RegisterField label="Lote" optional>
              <select value={form.loteId} onChange={e => setForm(f => ({ ...f, loteId: e.target.value, subloteId: '' }))}>
                <option value="">Sin lote</option>
                {lotes.map(l => <option key={l.id} value={l.id}>{l.nombre} ({l.unidad})</option>)}
              </select>
            </RegisterField>
            <RegisterField label="Sublote" optional>
              <select value={form.subloteId} onChange={e => update('subloteId', e.target.value)} disabled={!form.loteId}>
                <option value="">Sin sublote</option>
                {lotSublots.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </RegisterField>
            <div />
            <RegisterField label="Tópicos por defecto" optional><textarea value={form.defaultTopics} onChange={e => update('defaultTopics', e.target.value)} placeholder={'temp\nhumedad'} /></RegisterField>
            <RegisterField label="Tópicos personalizados" optional><textarea value={form.customTopics} onChange={e => update('customTopics', e.target.value)} placeholder="Ej.: ventilacion/estado" /></RegisterField>
            <RegisterField label="Usuario" optional><input value={form.username} onChange={e => update('username', e.target.value)} placeholder="Ej.: agrosoft" /></RegisterField>
            <RegisterField label="Contraseña" optional help={config?.hasPassword ? 'Hay una guardada (cifrada). Déjala vacía para conservarla.' : 'Se guarda cifrada.'}>
              <input type="password" value={form.password} onChange={e => update('password', e.target.value)} placeholder="••••••••" autoComplete="new-password" />
            </RegisterField>
            <RegisterField label="Activo" required><Switch on={form.active} onToggle={() => update('active', !form.active)} label="Cambiar conexión activa" /></RegisterField>
            <RegisterField label="Descubrimiento automático" optional help="Crea los sensores al detectar tópicos nuevos.">
              <Switch on={form.discovery} onToggle={() => update('discovery', !form.discovery)} label="Cambiar descubrimiento automático" />
            </RegisterField>
          </div>
        </section>
        {notice && <div role="alert" className="sensor-notice" style={{ marginTop: 12, ...(notice.ok ? {} : { background: '#fee7e7', color: '#b92f2f' }) }}>{notice.message}</div>}
        <div className="connection-actions">
          <button type="button" onClick={onCancel} className="iot-outline">Cancelar</button>
          {canManage && <button type="button" onClick={save} disabled={busy} className="iot-primary">{busy ? 'Guardando...' : 'Guardar conexión'}</button>}
        </div>
      </div>

      <aside className="iot-panel sensor-connection-card">
        <h2>Estado del broker</h2>
        <div className="broker-status"><i style={test && !test.ok ? { background: '#c73535' } : undefined} /><strong>{test ? (test.ok ? 'Responde' : 'Sin respuesta') : 'Sin comprobar'}</strong></div>
        <div className="broker-facts">
          <div className="broker-fact"><small>Red</small><strong>Local (sin internet)</strong></div>
          <div className="broker-fact"><small>Sensores con lecturas vigentes</small><strong>{connected} de {sensors.length}</strong></div>
          <div className="broker-fact"><small>Último mensaje recibido</small><strong>{lastMessage ? formatDateTime(lastMessage) : '—'}</strong></div>
        </div>
        <button type="button" onClick={runTest} disabled={testing} className="iot-outline connection-test-button">
          <Radio size={13} /> {testing ? 'Probando…' : 'Probar conexión'}
        </button>
        {test && <div className="sensor-info-box" style={test.ok ? undefined : { background: '#fee7e7', color: '#b92f2f' }}><Info size={14} style={{ flex: '0 0 auto' }} /><span>{test.message}</span></div>}
        <div className="sensor-info-box"><Info size={14} style={{ flex: '0 0 auto' }} /><span>La contraseña se guarda cifrada y no se devuelve en las respuestas de la API.</span></div>
      </aside>
    </div>
  )
}
