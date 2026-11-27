/** Cultivo activo con sus nombres resueltos. Con uno activo, cada pantalla muestra solo sus registros. */
export interface CropScope {
  id: string
  unidadId: string
  unidad: string
  lote: string
  sublote?: string
  cultivo: string
}

/** Datos con los que un registro puede vincularse a un cultivo. */
export interface ScopedRecord {
  /** Vínculo directo (registros creados con un cultivo activo). */
  cultivoId?: string
  unit?: string
  lot?: string
  crop?: string
}

const norm = (value?: string) => (value ?? '').trim().toLowerCase()

/**
 * Sin cultivo activo todo es visible. Con uno activo, un registro pertenece al cultivo si trae su `cultivoId`
 * o, en los datos de demostración que no lo tienen, si coinciden cultivo, unidad y lote.
 */
export function inCropScope(record: ScopedRecord, scope: CropScope | null | undefined): boolean {
  if (!scope) return true
  if (record.cultivoId) return record.cultivoId === scope.id
  if (!record.crop || norm(record.crop) !== norm(scope.cultivo)) return false
  if (record.unit && norm(record.unit) !== norm(scope.unidad)) return false
  if (record.lot && norm(record.lot) !== norm(scope.lote)) return false
  return true
}
