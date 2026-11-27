import type { ButtonHTMLAttributes } from 'react'

export default function LinkButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={`border-0 bg-transparent p-0 text-[13px] font-bold text-brand-600 ${className}`} />
}
