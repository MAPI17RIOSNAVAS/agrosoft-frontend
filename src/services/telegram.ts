import { api } from '../lib/api'

/** Estado del vínculo de la cuenta con el bot de Telegram. GET /telegram/mi-vinculo */
export interface EstadoTelegram {
  vinculado: boolean
  username: string | null
  vinculadoEn: string | null
}

/**
 * Código para vincular. POST /telegram/codigo
 * `enlace` (https://t.me/<bot>?start=<código>) abre el bot y le envía «/start <código>» automáticamente;
 * es null si el backend no tiene configurado TELEGRAM_BOT_USERNAME.
 */
export interface CodigoTelegram {
  codigo: string
  minutos: number
  expira: string
  enlace: string | null
}

export const consultarTelegram = () => api.get<EstadoTelegram>('/telegram/mi-vinculo')

export const generarCodigoTelegram = () => api.post<CodigoTelegram>('/telegram/codigo')

export const desvincularTelegram = () => api.delete<unknown>('/telegram/mi-vinculo')
