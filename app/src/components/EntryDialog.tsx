import { useState } from 'react'
import { Trash2, X } from 'lucide-react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { PRACTICE_LABELS, type PracticeType } from '@/types'

interface EntryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialMinutes: number
  initialType: PracticeType
  initialTitle: string
  heading: string
  description: string
  onApply: (minutes: number, type: PracticeType, title: string) => void
  onDelete?: () => void
}

export function EntryDialog({
  open,
  onOpenChange,
  initialMinutes,
  initialType,
  initialTitle,
  heading,
  description,
  onApply,
  onDelete,
}: EntryDialogProps) {
  const [hours, setHours] = useState(() => Math.floor(initialMinutes / 60))
  const [minutes, setMinutes] = useState(() => initialMinutes % 60)
  const [type, setType] = useState<PracticeType>(initialType)
  const [title, setTitle] = useState(initialTitle)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const totalMinutes = Math.min(1440, Math.min(24, Math.max(0, hours)) * 60 + Math.min(59, Math.max(0, minutes)))

  function apply() {
    if (totalMinutes <= 0) return
    onApply(totalMinutes, type, title.trim())
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="app-dialog" showCloseButton={false}>
        <DialogClose className="dialog-close" aria-label="Закрыть">
          <X size={21} aria-hidden="true" />
        </DialogClose>
        <DialogHeader className="text-left">
          <DialogTitle className="dialog-title">{heading}</DialogTitle>
          <DialogDescription className="dialog-description">{description}</DialogDescription>
        </DialogHeader>

        <div className="form-section">
          <span className="form-label">Точная длительность</span>
          <div className="duration-inputs">
            <label>
              <input
                type="number"
                min="0"
                max="24"
                inputMode="numeric"
                value={hours}
                onChange={(event) => setHours(Number(event.target.value))}
                aria-label="Часы"
              />
              <span>часы</span>
            </label>
            <label>
              <input
                type="number"
                min="0"
                max="59"
                inputMode="numeric"
                value={minutes}
                onChange={(event) => setMinutes(Number(event.target.value))}
                aria-label="Минуты"
              />
              <span>минуты</span>
            </label>
          </div>
        </div>

        <div className="form-section">
          <span className="form-label">Вид практики</span>
          <div className="practice-grid">
            {(Object.keys(PRACTICE_LABELS) as PracticeType[]).map((practice) => (
              <button
                key={practice}
                type="button"
                className={type === practice ? 'practice-option selected' : 'practice-option'}
                aria-pressed={type === practice}
                onClick={() => setType(practice)}
              >
                {PRACTICE_LABELS[practice]}
              </button>
            ))}
          </div>
        </div>

        <label className="form-section">
          <span className="form-label">Название контента <span>необязательно</span></span>
          <input
            className="text-input"
            type="text"
            maxLength={160}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Например, Extra English"
          />
        </label>

        <button
          type="button"
          className="gold-button dialog-apply"
          disabled={totalMinutes <= 0}
          onClick={apply}
        >
          Сохранить
        </button>

        {onDelete && (
          <button
            type="button"
            className={confirmDelete ? 'delete-button confirming' : 'delete-button'}
            onClick={() => {
              if (confirmDelete) {
                onDelete()
                onOpenChange(false)
              } else {
                setConfirmDelete(true)
              }
            }}
          >
            <Trash2 size={18} aria-hidden="true" />
            {confirmDelete ? 'Подтвердить удаление' : 'Удалить запись'}
          </button>
        )}
      </DialogContent>
    </Dialog>
  )
}
