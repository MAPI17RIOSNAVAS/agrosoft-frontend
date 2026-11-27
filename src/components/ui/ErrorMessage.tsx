export default function ErrorMessage({ message }: { message: string }) {
  return (
    <div role="alert" className="mb-3.5 flex items-start gap-2 rounded-lg border border-red-300 bg-red-100 px-3 py-2.5 text-[13px] text-red-600">
      <span className="mt-px shrink-0">✕</span> {message}
    </div>
  )
}
