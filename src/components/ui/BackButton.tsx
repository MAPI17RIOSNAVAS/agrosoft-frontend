import type { ButtonHTMLAttributes } from 'react'
import { ArrowLeft } from 'lucide-react'

export default function BackButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...props} className="mb-2 flex items-center gap-1.5 border-0 bg-transparent pb-5 text-[13px] font-medium text-slate-500">
      <ArrowLeft size={14} /> {children}
    </button>
  )
}
