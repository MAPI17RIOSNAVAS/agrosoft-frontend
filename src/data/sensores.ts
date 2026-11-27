// Tipos del módulo de sensores IoT. Los datos vienen del backend (services/sensores.ts).

export type SensorStatus = 'range' | 'alert' | 'offline'
export type SensorTab = 'monitoring' | 'alerts' | 'types' | 'connection'

export interface LiveSensor {
  id: string
  name: string
  code: string
  location: string
  /** Unidad productiva (se mantiene `unit` por compatibilidad con los filtros). */
  unit: string
  lot: string
  type: string
  value: number
  displayValue: string
  measure: string
  min: number
  max: number
  status: SensorStatus
  condition: string
  updated: string
  readings: number[]
  protocol: string
  topic: string
  url: string
  configuration: string
  active: boolean
  productionUnit: string
  sublot: string
  crop: string
  /** Identificadores para editar el sensor y para filtrar por cultivo activo. */
  typeId: string
  cultivoId?: string
  loteId?: string
  subloteId?: string
  configId?: string
  /** Tiempo de vida de la lectura, en minutos. */
  ttlMinutes: number
  /** Última medición (ISO) y última vez que el sensor se vio (ISO). */
  lastMeasurement: string | null
  lastSeen: string | null
  hasValue: boolean
}

export interface SensorAlert {
  id: string
  sensorId: string
  date: string
  sensor: string
  lot: string
  sublot: string
  measured: string
  threshold: string
  type: 'Exceso' | 'Déficit'
  notified: string
  active?: boolean
  cultivoId?: string
}

export interface SensorTypeRecord {
  id: string
  name: string
  unit: string
  decimals: number
  lifetime: number
  description: string
}

/** Configuración global de conexión (broker). La contraseña nunca llega del servidor. */
export interface IotConfig {
  id: string
  name: string
  protocol: string
  server: string
  port: number
  prefix: string
  lot: string
  sublot: string
  defaultTopics: string
  customTopics: string
  username: string
  hasPassword: boolean
  active: boolean
  discovery: boolean
}

export const EMPTY_SENSOR_TYPE = { name: '', unit: '', decimals: 1, lifetime: 10, description: '' }
