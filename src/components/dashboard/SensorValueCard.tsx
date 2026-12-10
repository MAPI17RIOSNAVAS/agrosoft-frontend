interface SensorValueCardProps {
  label: string
  value: number | string
  unit: string
}

export default function SensorValueCard({ label, value, unit }: SensorValueCardProps) {
  return (
    <div className="min-w-0 rounded-[10px] border border-gray-200 bg-gray-50 px-3 py-[22px] text-center">
      <div className="font-display text-[26px] font-extrabold leading-none text-gray-900">
        {value}
        <span className="ml-1 text-[11px] font-medium text-gray-500">{unit}</span>
      </div>
      <div className="mt-2 text-[11px] text-gray-600">{label}</div>
    </div>
  )
}
