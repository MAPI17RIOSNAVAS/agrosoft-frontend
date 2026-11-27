import { api } from '../lib/api'
import type { IotConfig, LiveSensor, SensorAlert, SensorTypeRecord } from '../data/sensores'

/* ───────── Respuestas del backend ───────── */

interface SensorApi {
  id: number
  codigo: string | null
  nombre: string
  tipo: { id: number; nombre: string; unidad: string; decimales: number; ttlMinutos: number } | null
  protocolo: string
  endpointUrl: string | null
  mqttTopic: string | null
  min: number | null
  max: number | null
  activo: boolean
  cultivoId: number | null
  cultivo: string | null
  loteId: number | null
  lote: string | null
  unidadProductiva: string | null
  subLoteId: number | null
  sublote: string | null
  globalConfigId: number | null
  configuracion: string | null
  ultimoValor: number | null
  ultimaMedicion: string | null
  visto: string | null
  conectado: boolean
  condicion: string
  estado: 'range' | 'alert' | 'offline'
  lecturasRecientes: number[]
}

interface AlertaApi {
  id: number
  fecha: string
  sensorId: number
  sensor: string
  cultivoId: number | null
  lote: string | null
  sublote: string | null
  valor: number
  umbral: number
  unidad: string
  tipo: 'Exceso' | 'Déficit'
  notificadoA: string | null
  activa: boolean
}

interface TipoApi { id: number; nombre: string; unidad: string; decimales: number; descripcion: string | null; ttl_minutos: number }

interface ConfigApi {
  id: number
  name: string
  broker: string
  port: number
  protocol: string
  topicPrefix: string
  defaultTopics: string
  customTopics: string
  loteId: number | null
  subLoteId: number | null
  username: string
  tienePassword: boolean
  activo: boolean
  autoDiscover: boolean
}

/* ───────── Formato ───────── */

const two = (n: number) => String(n).padStart(2, '0')

export const formatValue = (value: number, decimals: number) =>
  value.toLocaleString('es-CO', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

export function formatDateTime(iso: string) {
  const d = new Date(iso)
  return `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`
}

/** «Hace 8 s», «Hace 3 min», «Hace 2 h» o «Hace 4 d». */
export function relativeTime(iso: string | null) {
  if (!iso) return 'Sin lecturas'
  const seconds = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (seconds < 60) return `Hace ${seconds} s`
  if (seconds < 3600) return `Hace ${Math.round(seconds / 60)} min`
  if (seconds < 86400) return `Hace ${Math.round(seconds / 3600)} h`
  return `Hace ${Math.round(seconds / 86400)} d`
}

/* ───────── Sensores ───────── */

function toSensor(s: SensorApi): LiveSensor {
  const decimals = s.tipo?.decimales ?? 1
  const measure = s.tipo?.unidad ?? ''
  const place = [s.unidadProductiva, s.lote, s.sublote ?? s.cultivo].filter(Boolean).join(' · ')
  const offlineText = s.ultimaMedicion
    ? `Visto ${relativeTime(s.ultimaMedicion).toLowerCase()} (TTL ${s.tipo?.ttlMinutos ?? 10} min)`
    : 'Aún sin lecturas'
  return {
    id: String(s.id),
    name: s.nombre,
    code: s.codigo ?? `SEN-${s.id}`,
    location: place || 'Sin ubicación',
    unit: s.unidadProductiva ?? 'Sin unidad',
    lot: s.lote ?? 'Sin lote',
    type: s.tipo?.nombre ?? 'Sin tipo',
    value: s.ultimoValor ?? 0,
    displayValue: s.ultimoValor === null ? '—' : formatValue(s.ultimoValor, decimals),
    measure,
    min: s.min ?? 0,
    max: s.max ?? 0,
    status: s.estado,
    condition: s.condicion,
    updated: s.conectado ? relativeTime(s.ultimaMedicion) : offlineText,
    readings: s.lecturasRecientes,
    protocol: s.protocolo,
    topic: s.mqttTopic ?? '',
    url: s.endpointUrl ?? '',
    configuration: s.configuracion ?? 'Sin configuración',
    active: s.activo,
    productionUnit: s.unidadProductiva ?? 'Sin unidad',
    sublot: s.sublote ?? 'Sin sublote',
    crop: s.cultivo ?? 'Sin cultivo',
    typeId: s.tipo ? String(s.tipo.id) : '',
    cultivoId: s.cultivoId != null ? String(s.cultivoId) : undefined,
    loteId: s.loteId != null ? String(s.loteId) : undefined,
    subloteId: s.subLoteId != null ? String(s.subLoteId) : undefined,
    configId: s.globalConfigId != null ? String(s.globalConfigId) : undefined,
    ttlMinutes: s.tipo?.ttlMinutos ?? 10,
    lastMeasurement: s.ultimaMedicion,
    lastSeen: s.visto,
    hasValue: s.ultimoValor !== null,
  }
}

export async function loadSensors(): Promise<LiveSensor[]> {
  return (await api.get<SensorApi[]>('/sensores')).map(toSensor)
}

export interface SensorInput {
  name: string
  code: string
  typeId: string
  protocol: string
  topic: string
  url: string
  configId: string
  active: boolean
  loteId: string
  subloteId: string
  cultivoId: string
  min: number
  max: number
}

const body = (i: SensorInput) => ({
  nombre_sensor: i.name.trim(),
  codigo: i.code.trim() || undefined,
  tipo_sensor_id: Number(i.typeId),
  protocolo: i.protocol,
  mqtt_topic: i.protocol === 'MQTT' ? i.topic.trim() : '',
  endpoint_url: i.url.trim(),
  valor_minimo_sensor: i.min,
  valor_maximo_sensor: i.max,
  activo: i.active,
  cultivoId: i.cultivoId ? Number(i.cultivoId) : undefined,
  lote_id: i.loteId ? Number(i.loteId) : undefined,
  sub_lote_id: i.subloteId ? Number(i.subloteId) : undefined,
  global_config_id: i.configId ? Number(i.configId) : undefined,
})

export async function createSensor(input: SensorInput): Promise<LiveSensor> {
  return toSensor(await api.post<SensorApi>('/sensores', body(input)))
}

export async function updateSensor(id: string, input: SensorInput): Promise<LiveSensor> {
  return toSensor(await api.patch<SensorApi>(`/sensores/${id}`, body(input)))
}

export async function setSensorActive(id: string, active: boolean): Promise<LiveSensor> {
  return toSensor(await api.patch<SensorApi>(`/sensores/${id}`, { activo: active }))
}

export const deleteSensor = (id: string) => api.delete<void>(`/sensores/${id}`)

/* ───────── Lecturas ───────── */

export interface Reading {
  id: string
  date: string
  value: number
  unit: string
  notes: string | null
  condition: 'Normal' | 'Exceso' | 'Déficit'
}

interface LecturaApi { id: number; fecha: string; valor: number; unidad: string; observaciones: string | null; condicion: Reading['condition'] }

export async function loadReadings(sensorId: string, hours: number): Promise<Reading[]> {
  const rows = await api.get<LecturaApi[]>(`/sensores/${sensorId}/lecturas?horas=${hours}`)
  return rows.map(r => ({ id: String(r.id), date: r.fecha, value: r.valor, unit: r.unidad, notes: r.observaciones, condition: r.condicion }))
}

/** Lectura escrita a mano: sirve para probar un sensor y ver cómo se genera la alerta. */
export const addManualReading = (sensorId: string, value: string) =>
  api.post<{ condicion: string; alertaGenerada: boolean }>(`/sensores/${sensorId}/lecturas`, { valor: value })

/* ───────── Alertas ───────── */

export async function loadAlerts(): Promise<SensorAlert[]> {
  const rows = await api.get<AlertaApi[]>('/sensor-alertas')
  return rows.map(a => ({
    id: String(a.id),
    sensorId: String(a.sensorId),
    date: formatDateTime(a.fecha),
    sensor: a.sensor,
    lot: a.lote ?? '—',
    sublot: a.sublote ?? '—',
    measured: `${formatValue(a.valor, 1)} ${a.unidad}`.trim(),
    threshold: `${formatValue(a.umbral, 1)} ${a.unidad}`.trim(),
    type: a.tipo,
    notified: a.notificadoA ?? 'Sin encargado asignado',
    active: a.activa,
    cultivoId: a.cultivoId != null ? String(a.cultivoId) : undefined,
  }))
}

/* ───────── Tipos de sensor ───────── */

const toType = (t: TipoApi): SensorTypeRecord => ({
  id: String(t.id), name: t.nombre, unit: t.unidad, decimals: t.decimales, lifetime: t.ttl_minutos, description: t.descripcion ?? '',
})

export async function loadSensorTypes(): Promise<SensorTypeRecord[]> {
  return (await api.get<TipoApi[]>('/tipos-sensores')).map(toType)
}

export async function createSensorType(input: { name: string; unit: string; decimals: number; lifetime: number; description: string }): Promise<SensorTypeRecord> {
  const created = await api.post<TipoApi>('/tipos-sensores', {
    nombre: input.name.trim(),
    unidad: input.unit.trim(),
    decimales: input.decimals,
    ttl_minutos: input.lifetime,
    descripcion: input.description.trim() || undefined,
  })
  return toType(created)
}

/* ───────── Conexión global ───────── */

export async function loadConfig(lotes: { id: string; nombre: string }[], sublotes: { id: string; nombre: string }[]): Promise<IotConfig | null> {
  const rows = await api.get<ConfigApi[]>('/iot-global-config')
  const c = rows[0]
  if (!c) return null
  return {
    id: String(c.id),
    name: c.name,
    protocol: c.protocol,
    server: c.broker,
    port: c.port,
    prefix: c.topicPrefix,
    lot: lotes.find(l => l.id === String(c.loteId))?.nombre ?? '',
    sublot: sublotes.find(s => s.id === String(c.subLoteId))?.nombre ?? '',
    defaultTopics: c.defaultTopics,
    customTopics: c.customTopics,
    username: c.username,
    hasPassword: c.tienePassword,
    active: c.activo,
    discovery: c.autoDiscover,
  }
}

export interface ConfigInput {
  id?: string
  name: string
  protocol: string
  server: string
  port: number
  prefix: string
  loteId: string
  subloteId: string
  defaultTopics: string
  customTopics: string
  username: string
  /** Solo se envía si se escribe una nueva. */
  password: string
  active: boolean
  discovery: boolean
}

export async function saveConfig(input: ConfigInput): Promise<void> {
  const payload = {
    name: input.name,
    broker: input.server,
    port: input.port,
    protocol: input.protocol,
    topic_prefix: input.prefix,
    default_topics: input.defaultTopics,
    custom_topics: input.customTopics,
    lote_id: input.loteId ? Number(input.loteId) : undefined,
    sub_lote_id: input.subloteId ? Number(input.subloteId) : undefined,
    username: input.username,
    password: input.password || undefined,
    activo: input.active,
    auto_discover: input.discovery,
  }
  if (input.id) await api.patch(`/iot-global-config/${input.id}`, payload)
  else await api.post('/iot-global-config', payload)
}

export const testBroker = (broker: string, port: number) =>
  api.post<{ ok: boolean; mensaje: string }>('/iot-global-config/probar', { broker, port })
