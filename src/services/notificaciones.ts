import { api } from '../lib/api'

export interface Notificacion {
  id: number
  titulo: string
  mensaje: string
  leida: boolean
  tipo: string | null
  fecha: string | null
}

export const loadNotifications = () => api.get<Notificacion[]>('/notificaciones')

export const loadUnreadCount = async () => (await api.get<{ noLeidas: number }>('/notificaciones/conteo')).noLeidas

export const markAsRead = (id: number) => api.patch<Notificacion>(`/notificaciones/${id}/leida`)

export const markAllAsRead = () => api.patch<{ noLeidas: number }>('/notificaciones/leer-todas')

export interface NotificationCategory {
  clave: string
  titulo: string
  descripcion: string
  activa: boolean
}

/** Las categorías vienen del backend, que es quien decide qué avisos existen. */
export const loadPreferences = () => api.get<NotificationCategory[]>('/notificaciones/preferencias')

/** Se envían las categorías que el usuario NO quiere recibir. */
export const savePreferences = (desactivadas: string[]) => api.put<NotificationCategory[]>('/notificaciones/preferencias', { desactivadas })

export const deleteNotification = (id: number) => api.delete<void>(`/notificaciones/${id}`)
