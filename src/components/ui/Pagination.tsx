interface PaginationProps {
  shown: number
  total: number
  noun: string
  page: number
  pageCount: number
  onChange: (page: number) => void
}

export default function Pagination({ shown, total, noun, page, pageCount, onChange }: PaginationProps) {
  const btn = 'inline-flex h-[30px] min-w-[30px] items-center justify-center rounded-lg border border-slate-200 bg-white px-[7px] text-[11px] text-slate-600 disabled:opacity-55'
  return (
    <div className="flex min-h-[54px] items-center justify-between border-t border-slate-200 px-3.5 py-2.5 text-[11px] text-slate-400">
      <span>Mostrando {shown} de {total} {noun}</span>
      <div className="flex gap-1">
        <button className={btn} disabled={page === 1} onClick={() => onChange(Math.max(1, page - 1))}>Anterior</button>
        <button className={btn} disabled={page === pageCount} onClick={() => onChange(Math.min(pageCount, page + 1))}>Siguiente</button>
      </div>
    </div>
  )
}
