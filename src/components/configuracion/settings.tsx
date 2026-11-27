import type { ReactNode } from 'react'

export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-4 rounded-[14px] border border-slate-100 bg-white p-6 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      <h3 className="mb-[18px] mt-0 border-b border-slate-100 pb-3.5 font-display text-sm font-bold text-deep">{title}</h3>
      {children}
    </div>
  )
}

export function SettingRow({ label, sub, children }: { label: string; sub: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-[#F8F9F9] py-2.5">
      <div>
        <div className="text-[13px] font-medium text-[#404142]">{label}</div>
        <div className="text-[11px] text-[#9FA1A2]">{sub}</div>
      </div>
      <div className="ml-5 shrink-0">{children}</div>
    </div>
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[22px] w-10 shrink-0 rounded-full border-0 p-0 transition-colors duration-200 ${checked ? 'bg-deep' : 'bg-[#E5E6E6]'}`}
    >
      <span className={`absolute top-[3px] size-4 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-[left] duration-200 ${checked ? 'left-[21px]' : 'left-[3px]'}`} />
    </button>
  )
}

export const settingSelect =
  'h-[34px] cursor-pointer rounded-lg border border-[#E5E6E6] bg-[#FAFAFA] px-2.5 font-sans text-xs text-[#404142] outline-none'

export const settingSaveBtn = 'rounded-lg border-0 bg-deep px-[18px] py-2 font-display text-xs font-bold text-white'
