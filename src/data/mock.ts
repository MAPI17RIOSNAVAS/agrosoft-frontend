export type Role = 'admin' | 'aprendiz' | 'productor'

export interface User {
  id: string
  nombre: string
  apellido: string
  correo: string
  rol: Role
  password: string
  telefono?: string
  identificacion?: string
  avatar?: string
}

/** Usuarios de demostración (sin backend). */
export const MOCK_USERS: User[] = [
  { id: '1', nombre: 'Carlos', apellido: 'Mendoza', correo: 'admin@agrosoft.co', rol: 'admin', password: 'Agrosoft1' },
  { id: '2', nombre: 'Laura', apellido: 'Gómez', correo: 'tecnico@agrosoft.co', rol: 'productor', password: 'Agrosoft1' },
  { id: '3', nombre: 'Andrés', apellido: 'Torres', correo: 'aprendiz@agrosoft.co', rol: 'aprendiz', password: 'Agrosoft1' },
]

export const DASHBOARD_KPIS = {
  unidades: 4,
  contingencias: 2,
  tratamientos: 3,
}

export const SENSOR_ALERTS_BY_LOT = [
  { lote: 'Lote 1A', sobreMaximo: 2, bajoMinimo: 1 },
  { lote: 'Lote 2A', sobreMaximo: 1, bajoMinimo: 3 },
  { lote: 'Lote 5C', sobreMaximo: 2, bajoMinimo: 2 },
  { lote: 'Invernadero A', sobreMaximo: 3, bajoMinimo: 1 },
  { lote: 'Parcela 3', sobreMaximo: 1, bajoMinimo: 2 },
]

export const SENSOR_CONNECTION = [
  { name: 'En línea', value: 6, color: '#16a34a' },
  { name: 'Desconectado', value: 2, color: '#f59e0b' },
  { name: 'Inactivo', value: 2, color: '#9ca3af' },
]

export const REALTIME_SENSOR_DATA = [
  { hora: '08:00', minimo: 18, maximo: 28, temperatura: 21.4, humedadSuelo: 52, fueraUmbral: null },
  { hora: '08:10', minimo: 18, maximo: 28, temperatura: 22.1, humedadSuelo: 49, fueraUmbral: null },
  { hora: '08:20', minimo: 18, maximo: 28, temperatura: 23.8, humedadSuelo: 46, fueraUmbral: null },
  { hora: '08:30', minimo: 18, maximo: 28, temperatura: 25.2, humedadSuelo: 43, fueraUmbral: 43 },
  { hora: '08:40', minimo: 18, maximo: 28, temperatura: 27.4, humedadSuelo: 41, fueraUmbral: 41 },
  { hora: '08:50', minimo: 18, maximo: 28, temperatura: 29.1, humedadSuelo: 38, fueraUmbral: 38 },
  { hora: '09:00', minimo: 18, maximo: 28, temperatura: 27.8, humedadSuelo: 40, fueraUmbral: 40 },
  { hora: '09:10', minimo: 18, maximo: 28, temperatura: 26.3, humedadSuelo: 44, fueraUmbral: 44 },
  { hora: '09:20', minimo: 18, maximo: 28, temperatura: 24.9, humedadSuelo: 47, fueraUmbral: null },
  { hora: '09:30', minimo: 18, maximo: 28, temperatura: 23.7, humedadSuelo: 50, fueraUmbral: null },
]

export const LATEST_SENSOR_VALUES = [
  { label: 'Temperatura', value: 24.5, unit: '°C' },
  { label: 'Humedad aire', value: 68, unit: '%' },
  { label: 'Humedad suelo', value: 38, unit: '%' },
  { label: 'Luz', value: 42500, unit: 'lux' },
]
