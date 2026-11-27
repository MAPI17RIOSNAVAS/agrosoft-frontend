import type { Lote } from '../data/territorio'

export interface Point {
  latitud: string
  longitud: string
}

/** Área (m²), centroide y coordenadas GeoJSON de un polígono ingresado como texto. */
export function calculatePolygon(points: Point[]) {
  const coords = points.map(p => [Number(p.longitud), Number(p.latitud)] as [number, number])
  const valid = coords.length >= 3 && coords.every(([lng, lat]) => Number.isFinite(lng) && Number.isFinite(lat) && lng !== 0 && lat !== 0)
  if (!valid) return { valid: false, coords, areaM2: 0, centroid: [0, 0] as [number, number] }

  const latScale = 111320
  const lngScale = 111320 * Math.cos((coords[0][1] * Math.PI) / 180)
  let sum = 0
  for (let i = 0; i < coords.length; i++) {
    const [x1, y1] = coords[i]
    const [x2, y2] = coords[(i + 1) % coords.length]
    sum += x1 * lngScale * (y2 * latScale) - x2 * lngScale * (y1 * latScale)
  }
  const areaM2 = Math.abs(sum / 2)
  const centroid: [number, number] = [
    coords.reduce((s, p) => s + p[0], 0) / coords.length,
    coords.reduce((s, p) => s + p[1], 0) / coords.length,
  ]
  return { valid: true, coords, areaM2, centroid }
}

/** Índice del primer punto fuera del rectángulo envolvente del lote, o -1. */
export function findOutsidePoint(points: Point[], lot: Lote) {
  const coords = lot.poligono.coordinates[0]
  const lngs = coords.map(p => p[0])
  const lats = coords.map(p => p[1])
  return points.findIndex(p =>
    Number(p.longitud) < Math.min(...lngs) || Number(p.longitud) > Math.max(...lngs) ||
    Number(p.latitud) < Math.min(...lats) || Number(p.latitud) > Math.max(...lats),
  )
}
