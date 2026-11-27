export type ActividadEstado = 'completada' | 'en_progreso' | 'pendiente'

export interface Actividad {
  id: string
  nombre: string
  unidad: string
  fecha: string
  hora: string
  responsable: string
  descripcion: string
  estado: ActividadEstado
}

export interface ActividadMeta {
  unidad: string
  lote: string
  cultivo: string
  tipo: string
  subtipo: string
  costo: number
  /** Cultivo al que pertenece (actividades creadas con un cultivo activo). */
  cultivoId?: string
}

export const MOCK_ACTIVIDADES: Actividad[] = [
  { id: '1', nombre: 'Poda de formación', unidad: 'Cultivo de Tomate Norte', fecha: '2026-08-09', hora: '07:00', responsable: 'Andrés Torres', descripcion: 'Poda de chupones y hojas basales en plantas de tomate. Se eliminaron 3 tallos secundarios por planta.', estado: 'completada' },
  { id: '2', nombre: 'Transplante de plántulas', unidad: 'Invernadero Principal', fecha: '2026-08-08', hora: '06:30', responsable: 'Laura Gómez', descripcion: 'Trasplante de 400 plántulas de pepino desde el vivero al invernadero. Distancia 40x60 cm.', estado: 'completada' },
  { id: '3', nombre: 'Monitoreo de plagas', unidad: 'Parcela Experimental', fecha: '2026-08-10', hora: '08:00', responsable: 'Diego Hernández', descripcion: 'Revisión semanal de trampas amarillas y conteo de insectos plaga en parcelas 1 a 5.', estado: 'en_progreso' },
  { id: '4', nombre: 'Fertirrigación NPK', unidad: 'Cultivo de Lechuga Sur', fecha: '2026-08-10', hora: '06:00', responsable: 'Diego Hernández', descripcion: 'Preparación y aplicación de solución nutritiva completa con NPK 20-20-20.', estado: 'en_progreso' },
  { id: '5', nombre: 'Siembra de semillas', unidad: 'Vivero Agrosoft', fecha: '2026-08-07', hora: '07:30', responsable: 'Patricia Ruiz', descripcion: 'Siembra de 2000 semillas de tomate cherry en bandejas de germinación con sustrato Sunshine.', estado: 'completada' },
]

export const ACTIVITY_META: Record<string, ActividadMeta> = {
  '1': { unidad: 'Hortalizas', lote: 'Lote 3', cultivo: 'Tomate', tipo: 'Mantenimiento', subtipo: 'Poda', costo: 118400 },
  '2': { unidad: 'Hortalizas', lote: 'Lote 3', cultivo: 'Pepino', tipo: 'Siembra', subtipo: 'Trasplante', costo: 286000 },
  '3': { unidad: 'Pancoger', lote: 'Lote 1', cultivo: 'Fríjol', tipo: 'Monitoreo', subtipo: 'Control fitosanitario', costo: 74200 },
  '4': { unidad: 'Hortalizas', lote: 'Lote 2', cultivo: 'Lechuga', tipo: 'Fertilización', subtipo: 'Fertirrigación', costo: 193500 },
  '5': { unidad: 'Vivero', lote: 'Lote de propagación', cultivo: 'Tomate cherry', tipo: 'Siembra', subtipo: 'Semillero', costo: 342800 },
}

export const FALLBACK_META: ActividadMeta = { unidad: 'Sin asignar', lote: 'Sin asignar', cultivo: 'Sin asignar', tipo: 'Mantenimiento', subtipo: 'General', costo: 0 }

export interface ActividadDetalle {
  hours: number
  plants: number
  changeReason: string
  responsibles: { personId?: string; name: string; hours: number; rate: number; role: string }[]
  costs: { labor: number; supplies: number; services: number; depreciation: number }
  /** Insumos reservados para la actividad (cantidad en la unidad de uso del insumo). */
  supplies?: { itemId: string; name: string; quantity: number; unit: string }[]
  /** Herramientas ocupadas durante la actividad. */
  tools?: { itemId: string; name: string; hours: number }[]
  /** Lo realmente gastado al completar la actividad. */
  usedSupplies?: { itemId: string; name: string; quantity: number; unit: string; cost: number }[]
  usedTools?: { itemId: string; name: string; hours: number; depreciation: number; bookBefore: number; bookAfter: number }[]
  /** Quién cambió qué, cuándo y por qué. */
  history?: { id: string; date: string; user: string; reason: string | null; changes: Record<string, { antes: unknown; despues: unknown }> }[]
}

export const ACTIVITY_DETAIL: Record<string, ActividadDetalle> = {
  '1': { hours: 6.5, plants: 180, changeReason: 'Poda terminada y plantas verificadas', responsibles: [{ name: 'Andrés Torres', hours: 4.5, rate: 8500, role: 'Responsable principal' }, { name: 'Laura Gómez', hours: 2, rate: 8500, role: 'Personal de apoyo' }], costs: { labor: 55250, supplies: 37150, services: 16000, depreciation: 10000 } },
  '2': { hours: 8, plants: 400, changeReason: 'Trasplante completado en el área programada', responsibles: [{ name: 'Laura Gómez', hours: 4, rate: 9200, role: 'Responsable principal' }, { name: 'Patricia Ruiz', hours: 2, rate: 9200, role: 'Personal de apoyo' }, { name: 'Diego Hernández', hours: 2, rate: 9200, role: 'Personal de apoyo' }], costs: { labor: 73600, supplies: 148400, services: 48000, depreciation: 16000 } },
  '3': { hours: 4, plants: 250, changeReason: 'Monitoreo aún en ejecución', responsibles: [{ name: 'Diego Hernández', hours: 2.5, rate: 8000, role: 'Responsable principal' }, { name: 'Andrés Torres', hours: 1.5, rate: 8000, role: 'Personal de apoyo' }], costs: { labor: 32000, supplies: 15200, services: 15000, depreciation: 12000 } },
  '4': { hours: 5.5, plants: 320, changeReason: 'Aplicación iniciada según programación', responsibles: [{ name: 'Diego Hernández', hours: 3.5, rate: 8800, role: 'Responsable principal' }, { name: 'Laura Gómez', hours: 2, rate: 8800, role: 'Personal de apoyo' }], costs: { labor: 48400, supplies: 101100, services: 28000, depreciation: 16000 } },
  '5': { hours: 7, plants: 2000, changeReason: 'Siembra y conteo de bandejas finalizados', responsibles: [{ name: 'Patricia Ruiz', hours: 4, rate: 8200, role: 'Responsable principal' }, { name: 'Andrés Torres', hours: 3, rate: 8200, role: 'Personal de apoyo' }], costs: { labor: 57400, supplies: 221400, services: 48000, depreciation: 16000 } },
}

export const ESTADO_ACTIVIDAD: Record<ActividadEstado, { label: string; bg: string; color: string }> = {
  completada: { label: 'Completada', bg: '#EBF7DE', color: '#1D5500' },
  en_progreso: { label: 'En progreso', bg: '#EFF6FF', color: '#1d4ed8' },
  pendiente: { label: 'Pendiente', bg: '#FFFBEB', color: '#92400e' },
}

export const TIPOS_ACTIVIDAD = ['Mantenimiento', 'Monitoreo', 'Fertilización', 'Siembra', 'Cosecha']
export const LOTES = ['Lote 1', 'Lote 2', 'Lote 3']
export const SUBLOTES = ['Sublote 1A', 'Sublote 1B', 'Sublote 3A']
export const CULTIVOS = ['Fríjol', 'Tomate', 'Lechuga', 'Pepino']
export const PERSONAL = ['Laura Gómez', 'Andrés Ruiz', 'Diego Hernández', 'Patricia Ruiz']

export const activityType = (name: string) => {
  const n = name.toLowerCase()
  if (n.includes('monitoreo')) return 'Monitoreo'
  if (n.includes('fertirrigación')) return 'Fertilización'
  if (n.includes('siembra') || n.includes('transplante')) return 'Siembra'
  return 'Mantenimiento'
}

export const getMeta = (a: Actividad): ActividadMeta =>
  ACTIVITY_META[a.id] ?? { ...FALLBACK_META, tipo: activityType(a.nombre) }

export const currency = (value: number) =>
  value.toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 2 })

export const formatActivityDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
    .format(new Date(year, month - 1, day))
    .replace('.', '')
}
