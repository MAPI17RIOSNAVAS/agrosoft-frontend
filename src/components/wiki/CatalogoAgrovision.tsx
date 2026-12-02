import { useEffect, useState } from 'react'
import { loadCatalogo, type FichaAgrovision } from '../../services/agrovision'

const box = 'rounded-xl border border-slate-200 bg-white p-4'

export default function CatalogoAgrovision() {
  const [fichas, setFichas] = useState<FichaAgrovision[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [tipo, setTipo] = useState('todos')
  const [openId, setOpenId] = useState<string | null>(null)

  useEffect(() => {
    loadCatalogo()
      .then(setFichas)
      .catch(e => setError(e instanceof Error ? e.message : 'No se pudo cargar el catálogo.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-sm text-slate-400">Cargando catálogo...</p>
  if (error) return <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>

  const q = search.trim().toLowerCase()
  const filtered = fichas.filter(f =>
    (tipo === 'todos' || f.tipo === tipo) &&
    `${f.nombreComun} ${f.nombreCientifico ?? ''}`.toLowerCase().includes(q))

  return (
    <div>
      <div className="mb-4 flex gap-2.5 max-sm:flex-col">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre..." className="h-[42px] flex-1 rounded-[10px] border border-slate-200 bg-white px-3 text-[13px] outline-none" />
        <select value={tipo} onChange={e => setTipo(e.target.value)} className="h-[42px] rounded-[10px] border border-slate-200 bg-white px-3 text-[13px]">
          <option value="todos">Todos los tipos</option>
          <option value="enfermedad">Enfermedades</option>
          <option value="plaga">Plagas</option>
          <option value="deficiencia">Deficiencias</option>
          <option value="sano">Sano</option>
        </select>
      </div>

      <p className="mb-3 text-xs text-slate-400">{filtered.length} fichas de café · Fuente: AgroVisión</p>

      <div className="grid grid-cols-3 items-start gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {filtered.map(f => (
          <article key={f.id} className={box}>
            {f.fotoUrl && <img src={f.fotoUrl} alt={f.nombreComun} className="mb-3 h-36 w-full rounded-lg object-cover" />}
            <h3 className="m-0 text-sm font-bold text-brand-700">{f.nombreComun}</h3>
            <p className="m-0 text-xs italic text-slate-400">{f.nombreCientifico}</p>
            <p className="text-xs capitalize text-slate-500">{f.tipo}</p>
            <button onClick={() => setOpenId(openId === f.id ? null : f.id)} className="border-0 bg-transparent p-0 text-xs font-bold text-brand-600">
              {openId === f.id ? 'Ocultar detalle' : 'Ver detalle'}
            </button>
            {openId === f.id && (
              <div className="mt-3 text-xs text-slate-600">
                <p><strong>Descripción:</strong> {f.descripcion}</p>
                <p><strong>Síntomas:</strong> {f.sintomas}</p>
                {f.organosAfectados?.length > 0 && <p><strong>Órganos afectados:</strong> {f.organosAfectados.join(', ')}</p>}
                {f.medidasContencion && <p><strong>Contención:</strong> {f.medidasContencion}</p>}
                {f.protocoloQuimico && <p><strong>Protocolo químico:</strong> {f.protocoloQuimico}</p>}
                {!f.avalada && <p className="font-semibold text-amber-700">Ficha sin aval de un agrónomo.</p>}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}