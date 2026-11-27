import { useRef, useState } from 'react'
import { compressImage } from '../../lib/image'
import { Camera, X } from 'lucide-react'

interface PhotoModalProps {
  initials: string
  current: string | null
  onClose: () => void
  onSave: (photo: string) => void
}

/** Ventana para elegir una foto (JPG o PNG, máximo 2 MB). */
export default function PhotoModal({ initials, current, onClose, onSave }: PhotoModalProps) {
  const [draft, setDraft] = useState<string | null>(current)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const read = (file?: File) => {
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return setError('La imagen no puede superar 2 MB.')
    if (!['image/jpeg', 'image/png'].includes(file.type)) return setError('Selecciona una imagen JPG o PNG.')
    // Se reduce antes de enviarla al servidor
    compressImage(file, 600, 0.8).then(url => { setDraft(url); setError('') }).catch(() => setError('No se pudo leer la imagen.'))
  }

  return (
    <div className="profile-modal-overlay" onClick={onClose}>
      <div className="profile-photo-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <div className="profile-modal-head">
          <div><h2>Cambiar imagen</h2><p>Selecciona una nueva fotografía para tu perfil.</p></div>
          <button onClick={onClose} aria-label="Cerrar"><X size={16} /></button>
        </div>
        <div className="profile-photo-preview">{draft ? <img src={draft} alt="Vista previa" /> : <span>{initials}</span>}</div>
        <div
          className="profile-dropzone"
          onClick={() => fileRef.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); read(e.dataTransfer.files[0]) }}
        >
          <Camera size={22} />
          <strong>Arrastra tu foto aquí</strong>
          <span>o haz clic para seleccionar un archivo</span>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png" onChange={e => read(e.target.files?.[0])} />
        </div>
        {error && <div className="profile-modal-error">{error}</div>}
        <div className="profile-modal-actions">
          <button className="profile-secondary-button" onClick={onClose}>Cancelar</button>
          <button disabled={!draft} className="profile-primary-button" onClick={() => draft && onSave(draft)}>Guardar foto</button>
        </div>
      </div>
    </div>
  )
}
