import { useState } from 'react'
import { Info } from 'lucide-react'
import { API_URL } from '../../lib/api'
import type { IotConfig, LiveSensor, SensorTypeRecord } from '../../data/sensores'
import type { CultivoUnidad, Lote, Sublote, UnidadProductiva } from '../../data/territorio'
import type { SensorInput } from '../../services/sensores'
import { RegisterField, Switch } from './parts'

interface RegisterSensorScreenProps {
  initialSensor?: LiveSensor | null
  types: SensorTypeRecord[]
  units: UnidadProductiva[]
  lotes: Lote[]
  sublotes: Sublote[]
  cultivos: CultivoUnidad[]
  config: IotConfig | null
  /** Sensores ya registrados (se listan abajo para editarlos). */
  sensors: LiveSensor[]
  onCancel: () => void
  /** Guarda el sensor en el backend (crea o edita); si falla lanza el error. */
  onSave: (input: SensorInput, id?: string) => Promise<void>
  onEditExisting: (sensor: LiveSensor) => void
}

type FormState = {
  name: string; code: string; typeId: string; protocol: string; topic: string; url: string; configId: string
  active: boolean; unitId: string; loteId: string; subloteId: string; cultivoId: string; minimum: number; maximum: number
}

export default function RegisterSensorScreen({ initialSensor, types, units, lotes, sublotes, cultivos, config, sensors, onCancel, onSave, onEditExisting }: RegisterSensorScreenProps) {
  const [form, setForm] = useState<FormState>(() => {
    const lote = lotes.find(l => l.id === initialSensor?.loteId)
    return {
      name: initialSensor?.name ?? '',
      code: initialSensor?.code ?? '',
      typeId: initialSensor?.typeId ?? types[0]?.id ?? '',
      protocol: initialSensor?.protocol ?? 'MQTT',
      topic: initialSensor?.topic ?? '',
      url: initialSensor?.url ?? '',
      configId: initialSensor?.configId ?? '',
      active: initialSensor?.active ?? true,
      unitId: lote?.unidadId ?? '',
      loteId: initialSensor?.loteId ?? '',
      subloteId: initialSensor?.subloteId ?? '',
      cultivoId: initialSensor?.cultivoId ?? '',
      minimum: initialSensor?.min ?? 20,
      maximum: initialSensor?.max ?? 30,
    }
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm(f => ({ ...f, [key]: value }))

  const type = types.find(t => t.id === form.typeId)
  const unit = type?.unit ?? ''
  const unitLots = lotes.filter(l => !form.unitId || l.unidadId === form.unitId)
  const lotSublots = sublotes.filter(s => s.loteId === form.loteId)
  const lotCrops = cultivos.filter(c => (!form.loteId || c.loteId === form.loteId) && c.estado !== 'cancelado')
  const unitName = (id: string) => units.find(u => u.id === id)?.nombre ?? ''

  const save = async () => {
    if (!form.name.trim()) return setError('Escribe el nombre del sensor.')
    if (!form.typeId) return setError('Elige el tipo de sensor. Si no hay ninguno, créalo en la pestaña «Tipos de sensor».')
    if (form.protocol === 'MQTT' && !form.topic.trim()) return setError('El tópico MQTT es obligatorio cuando el protocolo es MQTT.')
    if (!form.loteId && !form.cultivoId) return setError('Asocia el sensor a un lote o a un cultivo.')
    if (!(form.minimum < form.maximum)) return setError('El valor mínimo del rango debe ser menor al máximo.')
    setError('')
    setBusy(true)
    try {
      await onSave({
        name: form.name, code: form.code, typeId: form.typeId, protocol: form.protocol, topic: form.topic, url: form.url, configId: form.configId,
        active: form.active, loteId: form.loteId, subloteId: form.subloteId, cultivoId: form.cultivoId, min: form.minimum, max: form.maximum,
      }, initialSensor?.id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el sensor.')
      setBusy(false)
    }
  }

  return (
    <>
      <div className="sensor-register-layout">
        <div className="sensor-register-main">
          <section className="iot-panel sensor-register-card">
            <h2>Datos del sensor</h2>
            <div className="sensor-register-grid" style={{ marginTop: 16 }}>
              <RegisterField label="Nombre del sensor" required>
                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ej.: Temperatura invernadero" />
              </RegisterField>
              <RegisterField label="Código" optional help="Si lo dejas vacío se genera solo.">
                <input value={form.code} onChange={e => set('code', e.target.value)} placeholder="Ej.: TMP-INV-001" />
              </RegisterField>
              <RegisterField label="Tipo de sensor" required>
                <select value={form.typeId} onChange={e => set('typeId', e.target.value)}>
                  {types.length === 0 && <option value="">Crea un tipo de sensor primero</option>}
                  {types.map(t => <option key={t.id} value={t.id}>{t.name} ({t.unit})</option>)}
                </select>
              </RegisterField>
              <RegisterField label="Protocolo" required>
                <select value={form.protocol} onChange={e => set('protocol', e.target.value)}><option>MQTT</option><option>HTTP</option></select>
              </RegisterField>
              <RegisterField label="Tópico MQTT" required={form.protocol === 'MQTT'} optional={form.protocol !== 'MQTT'} help="Obligatorio si el protocolo es MQTT.">
                <input value={form.topic} onChange={e => set('topic', e.target.value)} placeholder="Ej.: agrosoft/invernadero/temp" />
              </RegisterField>
              <RegisterField label="Dirección (URL)" optional full help="Para sensores que envían por HTTP.">
                <input type="url" value={form.url} onChange={e => set('url', e.target.value)} placeholder="http://192.168.1.50/lectura" />
              </RegisterField>
              <RegisterField label="Configuración global" optional>
                <select value={form.configId} onChange={e => set('configId', e.target.value)}>
                  <option value="">Sin configuración</option>
                  {config && <option value={config.id}>{config.name}</option>}
                </select>
              </RegisterField>
              <RegisterField label="Activo" required>
                <Switch on={form.active} onToggle={() => set('active', !form.active)} label="Cambiar estado activo" />
              </RegisterField>
            </div>
          </section>

          <section className="iot-panel sensor-register-card">
            <h2>Ubicación y rango óptimo</h2>
            <p className="sensor-register-subtitle">El rango depende del cultivo; fuera de él se genera una alerta.</p>
            <div className="sensor-register-grid">
              <RegisterField label="Unidad productiva" optional>
                <select value={form.unitId} onChange={e => setForm(f => ({ ...f, unitId: e.target.value, loteId: '', subloteId: '', cultivoId: '' }))}>
                  <option value="">Todas</option>
                  {units.map(u => <option key={u.id} value={u.id}>{u.nombre}</option>)}
                </select>
              </RegisterField>
              <RegisterField label="Lote" required help="Elige un lote o un cultivo.">
                <select value={form.loteId} onChange={e => setForm(f => ({ ...f, loteId: e.target.value, subloteId: '', cultivoId: '' }))}>
                  <option value="">Sin lote</option>
                  {unitLots.map(l => <option key={l.id} value={l.id}>{l.nombre}{!form.unitId ? ` (${unitName(l.unidadId)})` : ''}</option>)}
                </select>
              </RegisterField>
              <RegisterField label="Sublote" optional>
                <select value={form.subloteId} onChange={e => set('subloteId', e.target.value)} disabled={!form.loteId}>
                  <option value="">Sin sublote</option>
                  {lotSublots.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </RegisterField>
              <RegisterField label="Cultivo" optional full help="El encargado del cultivo recibe las alertas del sensor.">
                <select value={form.cultivoId} onChange={e => set('cultivoId', e.target.value)}>
                  <option value="">Sin cultivo</option>
                  {lotCrops.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </RegisterField>
              <RegisterField label="Valor mínimo del rango" required>
                <div className="sensor-unit-input"><input type="number" value={form.minimum} onChange={e => set('minimum', Number(e.target.value))} /><span>{unit}</span></div>
              </RegisterField>
              <RegisterField label="Valor máximo del rango" required>
                <div className="sensor-unit-input"><input type="number" value={form.maximum} onChange={e => set('maximum', Number(e.target.value))} /><span>{unit}</span></div>
              </RegisterField>
            </div>
            <div className="optimal-range">
              <div className="optimal-range-track">
                <span className="optimal-range-zone" />
                <span className="optimal-range-mark" style={{ left: '28%' }} />
                <span className="optimal-range-mark" style={{ right: '28%' }} />
              </div>
              <div className="optimal-range-labels">
                <span>Déficit &lt; {form.minimum} {unit}</span>
                <span>Óptimo {form.minimum} – {form.maximum} {unit}</span>
                <span>Exceso &gt; {form.maximum} {unit}</span>
              </div>
            </div>
          </section>
        </div>

        <aside className="iot-panel sensor-register-card">
          <h2>¿Cómo llegan las lecturas?</h2>
          <p className="sensor-register-subtitle">Cada dispositivo envía su valor al servidor por la red local, sin internet.</p>
          <div className="sensor-console">
            <strong>POST {API_URL}/sensor-lecturas</strong>
            <div>{`{"sensor_id": ${initialSensor?.id ?? '<id>'}, "valor": 30.5}`}</div>
            <div>{initialSensor ? 'Este es el id de este sensor.' : 'El id se asigna al guardar.'}</div>
          </div>
          <div className="sensor-info-box"><Info size={14} style={{ flex: '0 0 auto' }} /><span>El sensor queda Conectado cuando recibe una lectura y se marca Desconectado si pasa su tiempo de vida sin recibir otra.</span></div>
          <div className="sensor-info-box"><Info size={14} style={{ flex: '0 0 auto' }} /><span>Al guardar podrás escribir una lectura de prueba desde el detalle del sensor.</span></div>
        </aside>
      </div>

      {error && <div role="alert" className="sensor-notice" style={{ marginTop: 15, background: '#fee7e7', color: '#b92f2f' }}>{error}</div>}
      <div className="sensor-register-actions" style={{ marginTop: 15 }}>
        <button type="button" onClick={onCancel} className="iot-outline">Cancelar</button>
        <button type="button" onClick={save} disabled={busy} className="iot-primary">{busy ? 'Guardando...' : initialSensor ? 'Guardar cambios' : 'Guardar sensor'}</button>
      </div>

      <section className="iot-panel registered-sensors">
        <h2>Sensores registrados</h2>
        <div className="detail-table-wrap">
          <table className="detail-table" style={{ minWidth: 760 }}>
            <thead><tr><th>Sensor</th><th>Tipo</th><th>Ubicación</th><th>Protocolo</th><th>Rango</th><th>Estado</th><th>Acción</th></tr></thead>
            <tbody>
              {sensors.map(s => (
                <tr key={s.id}>
                  <td><button type="button" onClick={() => onEditExisting(s)} className="registered-sensor-link">{s.name}</button></td>
                  <td>{s.type}</td>
                  <td>{s.location}</td>
                  <td>{s.protocol}</td>
                  <td>{s.min} - {s.max} {s.measure}</td>
                  <td>
                    <span className="detail-badge" style={s.active ? { background: '#e3f3e7', color: '#2f6b3f' } : { background: '#eef0ee', color: '#737c76' }}>{s.active ? 'Activo' : 'Inactivo'}</span>
                  </td>
                  <td><button type="button" onClick={() => onEditExisting(s)} className="iot-outline">Editar</button></td>
                </tr>
              ))}
              {sensors.length === 0 && <tr><td colSpan={7} style={{ padding: 24, textAlign: 'center', color: '#89918c' }}>Aún no hay sensores registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
