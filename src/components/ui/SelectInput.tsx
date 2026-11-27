import type { ReactNode, SelectHTMLAttributes } from 'react'
import FieldWrap from './FieldWrap'
import { fieldInputClass } from './fieldStyles'

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  icon: ReactNode
}

export default function SelectInput({ label, icon, children, className = '', ...props }: SelectInputProps) {
  return (
    <FieldWrap label={label} icon={icon}>
      <select {...props} className={`${fieldInputClass} cursor-pointer ${className}`}>
        {children}
      </select>
    </FieldWrap>
  )
}
