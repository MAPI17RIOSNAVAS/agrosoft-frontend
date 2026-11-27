import { CheckCircle2 } from 'lucide-react'

export default function Toast({ message }: { message: string }) {
  if (!message) return null
  return (
    <div role="status" className="fixed right-6 top-20 z-[9999] flex animate-fade-in items-center gap-2 rounded-[10px] bg-brand-700 px-[18px] py-3 text-[13px] font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.15)]">
      <CheckCircle2 size={15} /> {message}
    </div>
  )
}
