import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `primary` = degradado verde; `deep` = verde sólido del registro. */
  variant?: 'primary' | 'deep'
}

const VARIANTS = {
  primary: 'bg-gradient-to-br from-brand-700 to-brand-600',
  deep: 'bg-[#15733e]',
}

export default function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`block w-full rounded-[9px] border-0 py-[13px] font-display text-sm font-bold tracking-[-0.01em] text-white shadow-[0_4px_14px_rgba(22,163,74,0.3)] transition hover:not-disabled:-translate-y-px hover:not-disabled:brightness-110 disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  )
}
