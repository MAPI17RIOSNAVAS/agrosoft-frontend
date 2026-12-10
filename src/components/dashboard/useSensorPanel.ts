import { useEffect, useState } from 'react'
import * as sensoresService from '../../services/sensores'
import type { Reading } from '../../services/sensores'
import type { LiveSensor, SensorAlert } from '../../data/sensores'

/** Cada cuánto se refresca el panel de sensores del inicio. */
const REFRESH_MS = 15_000
/** Alertas que cuentan en «Alertas por lote y tipo» (igual que el escritorio). */
const ALERT_WINDOW_DAYS = 7
/** Puntos de la gráfica «Lecturas en tiempo real». */
const CHART_POINTS = 30

export interface SensorValue { label: string; value: string; unit: string }
export interface ConnectionSlice { name: string; value: number; color: string }
export interface AlertsByLot { lote: string; sobreMaximo: number; bajoMinimo: number }
export interface ChartPoint {
  hora: string
  minimo: number | null
  maximo: number | null
  temperatura: number | null
  humedadSuelo: number | null
  fueraUmbral: number | null
}

export interface SensorPanel {
  loading: boolean
  error: string | null
  latest: SensorValue[]
  connection: ConnectionSlice[]
  total: number
  alertsByLot: AlertsByLot[]
  chart: ChartPoint[]
  /** Rango óptimo del sensor de temperatura de la gráfica (franja verde). */
  tempRange: { min: number; max: number } | null
}

const norm = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** El sensor que representa la variable: el activo y conectado de ese tipo con la lectura más reciente. */
export function representative(sensors: LiveSensor[], ...types: string[]): LiveSensor | undefined {
  return sensors
    .filter(s => s.active && s.status !== 'offline' && types.some(t => norm(s.type).includes(t)))
    .sort((a, b) => (b.lastMeasurement ?? '').localeCompare(a.lastMeasurement ?? ''))[0]
}

const VARIABLES: { label: string; unit: string; types: string[] }[] = [
  { label: 'Temperatura', unit: '°C', types: ['temperatura'] },
  { label: 'Humedad aire', unit: '%', types: ['humedad relativa', 'humedad del aire', 'humedad aire'] },
  { label: 'Humedad suelo', unit: '%', types: ['humedad del suelo', 'humedad suelo', 'suelo'] },
  { label: 'Luz', unit: 'lux', types: ['luminosidad', 'luz'] },
]

export function latestValues(sensors: LiveSensor[]): SensorValue[] {
  return VARIABLES.map(v => {
    const s = representative(sensors, ...v.types)
    return { label: v.label, value: s?.hasValue ? s.displayValue : '—', unit: s?.measure || v.unit }
  })
}

export function connectionOf(sensors: LiveSensor[]): ConnectionSlice[] {
  return [
    { name: 'En línea', value: sensors.filter(s => s.active && s.status !== 'offline').length, color: '#16a34a' },
    { name: 'Desconectado', value: sensors.filter(s => s.active && s.status === 'offline').length, color: '#f59e0b' },
    { name: 'Inactivo', value: sensors.filter(s => !s.active).length, color: '#9ca3af' },
  ]
}

/** «dd/MM/yyyy HH:mm:ss» (como lo da el servicio) → Date. */
function parseAlertDate(text: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})$/.exec(text)
  return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +m[6]) : null
}

export function alertsByLotOf(alerts: SensorAlert[], now = new Date()): AlertsByLot[] {
  const since = now.getTime() - ALERT_WINDOW_DAYS * 24 * 3600 * 1000
  const byLot = new Map<string, AlertsByLot>()
  for (const a of alerts) {
    const date = parseAlertDate(a.date)
    if (!date || date.getTime() < since) continue
    const row = byLot.get(a.lot) ?? { lote: a.lot, sobreMaximo: 0, bajoMinimo: 0 }
    if (a.type === 'Exceso') row.sobreMaximo++
    else row.bajoMinimo++
    byLot.set(a.lot, row)
  }
  return [...byLot.values()].sort((a, b) => (b.sobreMaximo + b.bajoMinimo) - (a.sobreMaximo + a.bajoMinimo) || a.lote.localeCompare(b.lote, 'es'))
}

const two = (n: number) => String(n).padStart(2, '0')
const minuteKey = (iso: string) => { const d = new Date(iso); return `${two(d.getHours())}:${two(d.getMinutes())}` }

/** Une las lecturas de temperatura y humedad del suelo por minuto (el backend guarda una por minuto). */
export function chartOf(temp: LiveSensor | undefined, tempReadings: Reading[], soil: LiveSensor | undefined, soilReadings: Reading[]): ChartPoint[] {
  const rows = new Map<string, { time: number; point: ChartPoint }>()
  const row = (iso: string) => {
    const key = minuteKey(iso)
    let r = rows.get(key)
    if (!r) {
      r = { time: new Date(iso).getTime(), point: { hora: key, minimo: temp?.min ?? null, maximo: temp?.max ?? null, temperatura: null, humedadSuelo: null, fueraUmbral: null } }
      rows.set(key, r)
    }
    return r.point
  }
  const lastOf = (list: Reading[]) => [...list].sort((a, b) => a.date.localeCompare(b.date)).slice(-CHART_POINTS)
  for (const r of lastOf(tempReadings)) row(r.date).temperatura = r.value
  for (const r of lastOf(soilReadings)) {
    const p = row(r.date)
    p.humedadSuelo = r.value
    if (soil && (r.value < soil.min || r.value > soil.max)) p.fueraUmbral = r.value
  }
  return [...rows.values()].sort((a, b) => a.time - b.time).slice(-CHART_POINTS).map(r => r.point)
}

const EMPTY: SensorPanel = { loading: true, error: null, latest: latestValues([]), connection: connectionOf([]), total: 0, alertsByLot: [], chart: [], tempRange: null }

/** Datos reales de los sensores para el inicio del administrador; se refresca solo mientras está abierto. */
export function useSensorPanel(enabled: boolean): SensorPanel {
  const [panel, setPanel] = useState<SensorPanel>(EMPTY)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false

    const load = async () => {
      try {
        const [sensors, alerts] = await Promise.all([
          sensoresService.loadSensors(),
          sensoresService.loadAlerts().catch(() => [] as SensorAlert[]),
        ])
        const temp = representative(sensors, 'temperatura')
        const soil = representative(sensors, 'humedad del suelo', 'humedad suelo', 'suelo')
        const [tempReadings, soilReadings] = await Promise.all([
          temp ? sensoresService.loadReadings(temp.id, 24).catch(() => [] as Reading[]) : Promise.resolve([] as Reading[]),
          soil ? sensoresService.loadReadings(soil.id, 24).catch(() => [] as Reading[]) : Promise.resolve([] as Reading[]),
        ])
        if (cancelled) return
        setPanel({
          loading: false,
          error: null,
          latest: latestValues(sensors),
          connection: connectionOf(sensors),
          total: sensors.length,
          alertsByLot: alertsByLotOf(alerts),
          chart: chartOf(temp, tempReadings, soil, soilReadings),
          tempRange: temp ? { min: temp.min, max: temp.max } : null,
        })
      } catch (e) {
        if (!cancelled) setPanel(p => ({ ...p, loading: false, error: e instanceof Error ? e.message : 'No se pudieron cargar los sensores' }))
      }
    }

    void load()
    const timer = window.setInterval(() => void load(), REFRESH_MS)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [enabled])

  return panel
}
