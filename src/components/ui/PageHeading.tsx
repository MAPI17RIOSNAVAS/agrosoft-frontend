import type { ReactNode } from 'react'

interface PageHeadingProps {
  title: string
  subtitle?: string
  action?: ReactNode
}

export default function PageHeading({ title, subtitle, action }: PageHeadingProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-[18px]">
      <div>
        <h1 className="m-0 font-display text-[clamp(26px,2.2vw,32px)] font-extrabold leading-[1.15] tracking-[-0.02em] text-brand-900">{title}</h1>
        {subtitle && <p className="mb-0 mt-1.5 max-w-[740px] text-[13px] leading-normal text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
