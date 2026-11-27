// Tipos y etiquetas del control fitosanitario. Los datos vienen del backend (services/fitosanitario.ts).

export type Gravedad = 'baja' | 'media' | 'alta' | 'critica'
export type IncidenciaEstado = 'activa' | 'en_seguimiento' | 'resuelta' | 'cerrada'

export interface Incidencia {
  id: string
  nombre: string
  unidad: string
  tipo: string
  /** Zona escrita al registrar; si no hay, el lote. */
  zona: string
  fecha: string
  descripcion: string
  gravedad: Gravedad
  estado: IncidenciaEstado
  /** Quién la registró. */
  responsable: string
  evidencias: number
  cultivoId?: string
  cultivo: string
  lote: string
  sublote: string
  epaId?: string
  epa?: string
  /** Manejo recomendado de la ficha de EPA relacionada (Wiki). */
  manejo?: string
}

export type TreatmentStatus = 'programado' | 'en_ejecucion' | 'seguimiento' | 'finalizado'
export type ApprovalStatus = 'pendiente' | 'aprobado' | 'rechazado'

export interface TreatmentRecord {
  id: string
  name: string
  type: string
  crop: string
  unit: string
  lot: string
  sublot: string
  applicationDate: string
  responsible: string
  product: string
  dose: string
  method: string
  /** Contingencia que lo originó, o «Preventivo». */
  origin: string
  originId?: string
  status: TreatmentStatus
  approval: ApprovalStatus
  approvedBy?: string
  cost: number
  observations: string
  /** Quién lo registró. */
  registeredById?: string
  /** Lo creó y aprobó el administrador: no pasa por Aprobaciones. */
  autoApproved?: boolean
  cultivoId?: string
}

export interface BadgeConfig {
  label: string
  bg: string
  color: string
}

export const TIPOS_CONTINGENCIA = ['Plaga', 'Enfermedad', 'Nutricional', 'Clima', 'Infraestructura', 'Otro']
export const TIPOS_TRATAMIENTO = ['Fungicida', 'Insecticida', 'Herbicida', 'Preventivo', 'Otro']
export const METODOS_APLICACION = ['Aspersión foliar', 'Aplicación dirigida', 'Fertirriego', 'Drench']

export const TREATMENT_STATUS: Record<TreatmentStatus, BadgeConfig> = {
  programado: { label: 'Programado', bg: '#fef3c7', color: '#92400e' },
  en_ejecucion: { label: 'En ejecución', bg: '#dbeafe', color: '#1d4ed8' },
  seguimiento: { label: 'Seguimiento', bg: '#e0f2fe', color: '#0369a1' },
  finalizado: { label: 'Finalizado', bg: '#dcfce7', color: '#166534' },
}

export const APPROVAL: Record<ApprovalStatus, BadgeConfig> = {
  pendiente: { label: 'Por aprobar', bg: '#fff1f2', color: '#be123c' },
  aprobado: { label: 'Aprobado', bg: '#dcfce7', color: '#166534' },
  rechazado: { label: 'Rechazado', bg: '#fee2e2', color: '#b91c1c' },
}

export const GRAVEDAD: Record<Gravedad, { label: string }> = {
  baja: { label: 'Baja' },
  media: { label: 'Media' },
  alta: { label: 'Alta' },
  critica: { label: 'Crítica' },
}

export const ESTADO_INCIDENCIA: Record<IncidenciaEstado, { label: string }> = {
  activa: { label: 'Activa' },
  en_seguimiento: { label: 'En seguimiento' },
  resuelta: { label: 'Resuelta' },
  cerrada: { label: 'Cerrada' },
}

export const money = (value: number) =>
  value.toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 2 })
