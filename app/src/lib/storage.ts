import type { AppData, AppSettings, PracticeType, SessionEntry, SoundPreset } from '@/types'
const STORAGE_KEY = 'english-hours-data-v1'
const practiceTypes: PracticeType[] = ['video', 'audio', 'reading', 'speaking']
const soundPresets: SoundPreset[] = ['off', 'soft', 'wood', 'chime']
export const DEFAULT_DATA: AppData = { version: 1, entries: [], settings: { initialMinutes: 45 * 60, monthlyGoalMinutes: 60 * 60, sound: 'soft', vibration: true } }
function safeNumber(value: unknown, fallback: number, maximum = 10_000_000): number { return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.min(Math.round(value), maximum) : fallback }
function sanitizeData(value: unknown): AppData {
  if (!value || typeof value !== 'object') return DEFAULT_DATA
  const candidate = value as Partial<AppData>; const settings = (candidate.settings ?? {}) as Partial<AppSettings>
  const entries = Array.isArray(candidate.entries) ? candidate.entries.flatMap((item): SessionEntry[] => {
    if (!item || typeof item !== 'object') return []
    const entry = item as Partial<SessionEntry>
    if (typeof entry.id !== 'string' || typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) return []
    return [{ id: entry.id, date: entry.date, minutes: safeNumber(entry.minutes, 0, 1440), type: practiceTypes.includes(entry.type as PracticeType) ? entry.type as PracticeType : 'video', title: typeof entry.title === 'string' ? entry.title.slice(0, 160) : '', createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : new Date().toISOString() }]
  }).filter((entry) => entry.minutes > 0) : []
  return { version: 1, entries, settings: { initialMinutes: safeNumber(settings.initialMinutes, DEFAULT_DATA.settings.initialMinutes), monthlyGoalMinutes: safeNumber(settings.monthlyGoalMinutes, DEFAULT_DATA.settings.monthlyGoalMinutes), sound: soundPresets.includes(settings.sound as SoundPreset) ? settings.sound as SoundPreset : 'soft', vibration: typeof settings.vibration === 'boolean' ? settings.vibration : true } }
}
export function loadData(): AppData { try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? sanitizeData(JSON.parse(raw)) : DEFAULT_DATA } catch { return DEFAULT_DATA } }
export function saveData(data: AppData): boolean { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true } catch { return false } }
export function parseBackup(raw: string): AppData { const parsed: unknown = JSON.parse(raw); if (!parsed || typeof parsed !== 'object' || !('settings' in parsed) || !('entries' in parsed)) throw new Error('invalid-backup'); return sanitizeData(parsed) }
export function downloadBackup(data: AppData): void { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `english-hours-${new Date().toISOString().slice(0, 10)}.json`; anchor.click(); URL.revokeObjectURL(url) }
