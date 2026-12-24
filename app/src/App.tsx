import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import { AppHeader } from '@/components/AppHeader'
import { BottomNav } from '@/components/BottomNav'
import { playClick } from '@/lib/sound'
import { DEFAULT_DATA, downloadBackup, loadData, saveData } from '@/lib/storage'
import { toDateKey } from '@/lib/stats'
import { HomePage } from '@/pages/HomePage'
import { SettingsPage } from '@/pages/SettingsPage'
import { StatsPage } from '@/pages/StatsPage'
import type { AppData, AppSettings, AppTab, PracticeType, SessionEntry } from '@/types'
const pageTitles: Record<AppTab, string> = { home: 'Мои часы английского', stats: 'Статистика', settings: 'Настройки' }
export default function App() {
  const [data, setData] = useState<AppData>(loadData)
  const [activeTab, setActiveTab] = useState<AppTab>('home')
  const [today, setToday] = useState(() => new Date())
  const [notice, setNotice] = useState('')
  const [storageError, setStorageError] = useState(false)
  const noticeTimer = useRef<number | undefined>(undefined)
  const notify = useCallback((message: string) => { window.clearTimeout(noticeTimer.current); setNotice(message); noticeTimer.current = window.setTimeout(() => setNotice(''), 2800) }, [])
  useEffect(() => { const timer = window.setInterval(() => setToday(new Date()), 60_000); const refreshDate = () => setToday(new Date()); document.addEventListener('visibilitychange', refreshDate); return () => { window.clearInterval(timer); window.clearTimeout(noticeTimer.current); document.removeEventListener('visibilitychange', refreshDate) } }, [])
  useEffect(() => { const saved = saveData(data); const timer = window.setTimeout(() => setStorageError(!saved), 0); return () => window.clearTimeout(timer) }, [data])
  useEffect(() => { if (navigator.storage?.persist) void navigator.storage.persist().catch(() => false) }, [])
  useEffect(() => {
    const handleFeedback = (event: MouseEvent) => { if (!(event.target instanceof Element)) return; const button = event.target.closest('button'); if (!button || button.hasAttribute('disabled') || button.dataset.feedback === 'none') return; playClick(data.settings.sound); if (data.settings.vibration && 'vibrate' in navigator) navigator.vibrate(8) }
    document.addEventListener('click', handleFeedback); return () => document.removeEventListener('click', handleFeedback)
  }, [data.settings.sound, data.settings.vibration])
  function changeTab(tab: AppTab) { setActiveTab(tab); window.scrollTo({ top: 0, behavior: 'auto' }) }
  function addEntry(minutes: number, type: PracticeType, title: string) { const entry: SessionEntry = { id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, date: toDateKey(new Date()), minutes, type, title, createdAt: new Date().toISOString() }; setData((current) => ({ ...current, entries: [...current.entries, entry] })); notify('Запись сохранена') }
  function updateEntry(id: string, minutes: number, type: PracticeType, title: string) { setData((current) => ({ ...current, entries: current.entries.map((entry) => entry.id === id ? { ...entry, minutes, type, title } : entry) })); notify('Изменения сохранены') }
  function deleteEntry(id: string) { setData((current) => ({ ...current, entries: current.entries.filter((entry) => entry.id !== id) })); notify('Запись удалена') }
  function updateSettings(patch: Partial<AppSettings>) { setData((current) => ({ ...current, settings: { ...current.settings, ...patch } })) }
  function resetData() { setData({ ...DEFAULT_DATA, entries: [], settings: { ...DEFAULT_DATA.settings, initialMinutes: 0, monthlyGoalMinutes: 0 } }); notify('Все данные удалены') }
  return <div className="app-shell"><AppHeader title={pageTitles[activeTab]} /><main>
    {storageError && <p className="storage-warning" role="alert">Браузер не смог сохранить изменения. Скачайте резервную копию в настройках.</p>}
    {activeTab === 'home' && <HomePage entries={data.entries} initialMinutes={data.settings.initialMinutes} today={today} onAdd={addEntry} onOpenStats={() => changeTab('stats')} />}
    {activeTab === 'stats' && <StatsPage data={data} today={today} onUpdate={updateEntry} onDelete={deleteEntry} />}
    {activeTab === 'settings' && <SettingsPage key={`${data.settings.initialMinutes}-${data.settings.monthlyGoalMinutes}`} settings={data.settings} onSettings={updateSettings} onExport={() => { downloadBackup(data); notify('Резервная копия скачана') }} onImport={(imported) => { setData(imported); notify('Данные восстановлены') }} onReset={resetData} onNotify={notify} />}
  </main><BottomNav activeTab={activeTab} onChange={changeTab} /><div className={notice ? 'notice visible' : 'notice'} role="status" aria-live="polite">{notice}</div></div>
}
