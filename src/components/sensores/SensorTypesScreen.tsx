import { useState } from 'react'
import { EMPTY_SENSOR_TYPE, type SensorTypeRecord } from '../../data/sensores'
import { RegisterField } from './parts'

interface SensorTypesScreenProps {
  types: SensorTypeRecord[]
  canManage: boolean
  /** Guarda el tipo en el backend; si falla lanza el error. */
  onCreate: (input: { name: string; unit: string; decimals: number; lifetime: number; description: string }) => Promise<void>
}

export default function SensorTypesScreen({ types, canManage, onCreate }: SensorTypesScreenProps) {
  const [form, setForm] = useState(EMPTY_SENSOR_TYPE)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const reset = () => { setForm(EMPTY_SENSOR_TYPE); setError('') }
  const save = async () => {
    if (!form.name.trim() || !form.unit.trim()) return setError('El nombre y la unidad son obligatorios.')
    if (types.some(t => t.name.toLowerCase() === form.name.trim().toLowerCase())) return setError('Ya existe un tipo de sensor con ese nombre.')
    setError('')
    setBusy(true)
    try {
      await onCreate(form)
      setForm(EMPTY_SENSOR_TYPE)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el tipo de sensor.')
    }
    setBusy(false)
  }

  return (
    <div className="sensor-types-layout">
      {canManage && (
        <section className="iot-panel sensor-types-card">
          <h2>Tipos registrados</h2>
          <div className="detail-table-wrap">
            <table className="detail-table" style={{ minWidth: 690 }}>
              <thead><tr><th>Nombre</th><th>Unidad</th><th>Decimales</th><th>Tiempo de vida</th><th>Descripción</th></tr></thead>
              <tbody>
                {types.map(r => (
                  <tr key={r.id}>
                    <td style={{ color: '#344039', fontWeight: 750 }}>{r.name}</td>
                    <td>{r.unit}</td>
                    <td>{r.decimals}</td>
                    <td>{r.lifetime} min</td>
                    <td>{r.description || 'Sin descripción'}</td>
                  </tr>
                ))}
                {types.length === 0 && <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: '#89918c' }}>Aún no hay tipos de sensor. Crea el primero con el formulario.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="iot-panel sensor-types-card">
        <h2>Nuevo tipo de sensor</h2>
        <div className="sensor-type-form-grid">
          <RegisterField label="Nombre" required>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ej.: Temperatura" />
          </RegisterField>
          <RegisterField label="Unidad" required>
            <input value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} placeholder="Ej.: °C" />
          </RegisterField>
        </div>
        <div className="sensor-type-form-grid equal">
          <RegisterField label="Decimales" required help="Cifras decimales al mostrar el valor.">
            <input type="number" min="0" max="6" value={form.decimals} onChange={e => setForm(f => ({ ...f, decimals: Number(e.target.value) }))} />
          </RegisterField>
          <RegisterField label="Tiempo de vida" required help="Si no llega una lectura en este tiempo, el sensor queda Desconectado.">
            <div className="sensor-unit-input">
              <input type="number" min="1" value={form.lifetime} onChange={e => setForm(f => ({ ...f, lifetime: Number(e.target.value) }))} />
              <span>min</span>
            </div>
          </RegisterField>
        </div>
        <div style={{ marginTop: 13 }}>
          <RegisterField label="Descripción" optional>
            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Ej.: Temperatura del aire." />
          </RegisterField>
        </div>
        {error && <div role="alert" className="sensor-notice" style={{ marginTop: 13, background: '#fee7e7', color: '#b92f2f' }}>{error}</div>}
        <div className="sensor-type-actions">
          <button type="button" onClick={reset} className="iot-outline">Cancelar</button>
          <button type="button" onClick={save} disabled={busy} className="iot-primary">{busy ? 'Guardando...' : 'Guardar tipo'}</button>
        </div>
      </section>
    </div>
  )
}
