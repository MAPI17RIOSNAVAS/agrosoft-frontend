interface BadgeProps {
  label: string
  bg: string
  color: string
}

export default function Badge({ label, bg, color }: BadgeProps) {
  return (
    <span className="inline-flex min-h-5 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[9.5px] font-bold leading-none" style={{ background: bg, color }}>
      {label}
    </span>
  )
}
