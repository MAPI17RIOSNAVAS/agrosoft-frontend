import { api } from '../lib/api'

/**
 * Chat con el asistente de Agrosoft: el backend reenvía la pregunta al bot de n8n
 * junto con el usuario del token. POST /asistente/mensajes { mensaje } → { respuesta }.
 */
export const preguntarAsistente = async (mensaje: string): Promise<string> => {
  const { respuesta } = await api.post<{ respuesta?: string | null }>('/asistente/mensajes', { mensaje })
  return respuesta?.trim() || 'El asistente no devolvió una respuesta. Intenta de nuevo.'
}
