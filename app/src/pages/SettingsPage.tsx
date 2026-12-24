import { useRef, useState } from 'react'
import { Download, Play, Trash2, Upload } from 'lucide-react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { playClick } from '@/lib/sound'
import { parseBackup } from '@/lib/storage'
import { SOUND_LABELS, type AppData, type AppSettings, type SoundPreset } from '@/types'
interface SettingsPageProps { settings: AppSettings; onSettings: (settings: Partial<AppSettings>) => void; onExport: () => void; onImport: (data: AppData) => void; onReset: () => void; onNotify: (message: string) => void }
export function SettingsPage({ settings, onSettings, onExport, onImport, onReset, onNotify }: SettingsPageProps) {
  const [initialHours, setInitialHours] = useState(settings.initialMinutes / 60)
  const [monthlyGoalHours, setMonthlyGoalHours] = useState(settings.monthlyGoalMinutes / 60)
  const fileInput = useRef<HTMLInputElement>(null)
  function saveGoals() { const safeInitial = Number.isFinite(initialHours) ? Math.max(0, initialHours) : 0; const safeGoal = Number.isFinite(monthlyGoalHours) ? Math.max(0, monthlyGoalHours) : 0; onSettings({ initialMinutes: Math.round(safeInitial * 60), monthlyGoalMinutes: Math.round(safeGoal * 60) }); onNotify('Настройки сохранены') }
  async function importBackup(file: File | undefined) { if (!file) return; try { onImport(parseBackup(await file.text())) } catch { onNotify('Не удалось прочитать резервную копию') } finally { if (fileInput.current) fileInput.current.value = '' } }
  return <div className="page-content settings-page">
    <section className="settings-section" aria-labelledby="goals-settings-title"><div className="settings-heading"><h2 id="goals-settings-title">Часы и цели</h2><p>Исходные часы входят только в общий прогресс.</p></div><div className="settings-card form-card">
      <label className="setting-field"><span><strong>Уже накоплено</strong><small>До начала учёта в приложении</small></span><span className="number-field"><input type="number" min="0" step="0.25" inputMode="decimal" value={initialHours} onChange={(event) => setInitialHours(Number(event.target.value))} aria-label="Уже накоплено часов" /><span>ч</span></span></label>
      <label className="setting-field"><span><strong>Цель месяца</strong><small>0 — отключить месячную цель</small></span><span className="number-field"><input type="number" min="0" step="1" inputMode="decimal" value={monthlyGoalHours} onChange={(event) => setMonthlyGoalHours(Number(event.target.value))} aria-label="Цель месяца в часах" /><span>ч</span></span></label>
      <button type="button" className="gold-button settings-save" onClick={saveGoals}>Сохранить настройки</button>
    </div></section>
    <section className="settings-section" aria-labelledby="sound-settings-title"><div className="settings-heading"><h2 id="sound-settings-title">Отклик кнопок</h2><p>Выберите звук и прослушайте его перед сохранением.</p></div><div className="settings-card sound-list">
      {(Object.keys(SOUND_LABELS) as SoundPreset[]).map((preset) => <div className={settings.sound === preset ? 'sound-option selected' : 'sound-option'} key={preset}><label><input type="radio" name="sound" value={preset} checked={settings.sound === preset} onChange={() => onSettings({ sound: preset })} /><span>{SOUND_LABELS[preset]}</span></label>{preset !== 'off' && <button type="button" className="icon-button" data-feedback="none" aria-label={`Прослушать: ${SOUND_LABELS[preset]}`} onClick={() => playClick(preset)}><Play size={18} fill="currentColor" aria-hidden="true" /></button>}</div>)}
      <label className="toggle-row"><span><strong>Лёгкая вибрация</strong><small>Если поддерживается телефоном</small></span><input type="checkbox" checked={settings.vibration} onChange={(event) => onSettings({ vibration: event.target.checked })} /></label>
    </div></section>
    <section className="settings-section" aria-labelledby="backup-settings-title"><div className="settings-heading"><h2 id="backup-settings-title">Резервная копия</h2><p>Записи хранятся в этом браузере. Экспортируйте копию, чтобы не потерять их при очистке данных.</p></div><div className="settings-card backup-actions">
      <button type="button" className="secondary-button" onClick={onExport}><Download size={19} aria-hidden="true" />Скачать копию</button>
      <button type="button" className="secondary-button" onClick={() => fileInput.current?.click()}><Upload size={19} aria-hidden="true" />Восстановить из файла</button>
      <input ref={fileInput} className="visually-hidden" type="file" accept="application/json,.json" onChange={(event) => void importBackup(event.target.files?.[0])} aria-label="Файл резервной копии" />
    </div></section>
    <section className="settings-section danger-section" aria-labelledby="danger-settings-title"><div className="settings-heading"><h2 id="danger-settings-title">Данные приложения</h2></div><AlertDialog><AlertDialogTrigger className="danger-trigger"><Trash2 size={18} aria-hidden="true" />Удалить все записи и настройки</AlertDialogTrigger><AlertDialogContent className="app-dialog"><AlertDialogHeader><AlertDialogTitle className="dialog-title">Удалить все данные?</AlertDialogTitle><AlertDialogDescription className="dialog-description">Записи, исходные часы и настройки будут удалены без возможности отмены. Сначала скачайте резервную копию.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel className="secondary-button">Отмена</AlertDialogCancel><AlertDialogAction className="delete-button confirming" onClick={onReset}>Удалить всё</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></section>
    <p className="version-label">Мои часы английского · версия 1.0</p>
  </div>
}
