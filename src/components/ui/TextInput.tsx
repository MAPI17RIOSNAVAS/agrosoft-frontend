import type { InputHTMLAttributes, ReactNode } from 'react'
import FieldWrap from './FieldWrap'
import { fieldInputClass } from './fieldStyles'

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  icon: ReactNode
}

export default function TextInput({ label, icon, className = '', ...props }: TextInputProps) {
  return (
    <FieldWrap label={label} icon={icon}>
      <input {...props} className={`${fieldInputClass} ${className}`} />
    </FieldWrap>
  )
}
