import type { AppData, SessionEntry } from '@/types'

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function fromDateKey(key: string): Date { const [year, month, day] = key.split('-').map(Number); return new Date(year, month - 1, day) }
export function addDays(date: Date, amount: number): Date { const result = new Date(date); result.setDate(result.getDate() + amount); return result }
export function getWeekDays(today: Date): Date[] { const monday = new Date(today); monday.setDate(today.getDate() - (today.getDay() + 6) % 7); return Array.from({ length: 7 }, (_, index) => addDays(monday, index)) }
export function getMonthKey(date: Date): string { return toDateKey(date).slice(0, 7) }
export function shiftMonth(monthKey: string, amount: number): string { const [year, month] = monthKey.split('-').map(Number); return getMonthKey(new Date(year, month - 1 + amount, 1)) }
function capitalize(value: string): string { return value.charAt(0).toUpperCase() + value.slice(1) }
export function getMonthLabel(monthKey: string): string { const [year, month] = monthKey.split('-').map(Number); return capitalize(new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1))) }
export function getTodayLabel(today: Date): string { return new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(today) }
export function formatShortDate(key: string): string { return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(fromDateKey(key)).replace('.', '') }
export function formatHours(minutes: number): string { return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(minutes / 60) }
export function formatDuration(minutes: number): string { const hours = Math.floor(minutes / 60); const rest = minutes % 60; if (hours === 0) return `${rest} мин`; if (rest === 0) return `${hours} ч`; return `${hours} ч ${rest} мин` }
export function plural(value: number, forms: [string, string, string]): string { const mod100 = Math.abs(value) % 100; const mod10 = mod100 % 10; if (mod100 > 10 && mod100 < 20) return forms[2]; if (mod10 > 1 && mod10 < 5) return forms[1]; if (mod10 === 1) return forms[0]; return forms[2] }
export function minutesForDate(entries: SessionEntry[], key: string): number { return entries.filter((entry) => entry.date === key).reduce((sum, entry) => sum + entry.minutes, 0) }
export function getTotalMinutes(data: AppData): number { return data.settings.initialMinutes + data.entries.reduce((sum, entry) => sum + entry.minutes, 0) }
export function getStreak(entries: SessionEntry[], today: Date): number {
  const activeDays = new Set(entries.filter((entry) => entry.minutes > 0).map((entry) => entry.date))
  const todayKey = toDateKey(today); const yesterdayKey = toDateKey(addDays(today, -1)); let cursor: Date
  if (activeDays.has(todayKey)) cursor = today; else if (activeDays.has(yesterdayKey)) cursor = addDays(today, -1); else return 0
  let streak = 0
  while (activeDays.has(toDateKey(cursor))) { streak += 1; cursor = addDays(cursor, -1) }
  return streak
}
export interface MonthBucket { label: string; minutes: number; containsToday: boolean }
export interface MonthStats { totalMinutes: number; activeDays: number; averageMinutes: number; buckets: MonthBucket[] }
export function getMonthStats(entries: SessionEntry[], monthKey: string, today: Date): MonthStats {
  const [year, month] = monthKey.split('-').map(Number); const monthEntries = entries.filter((entry) => entry.date.startsWith(monthKey)); const daysInMonth = new Date(year, month, 0).getDate(); const currentMonthKey = getMonthKey(today)
  const elapsedDays = monthKey === currentMonthKey ? today.getDate() : monthKey < currentMonthKey ? daysInMonth : 0
  const ranges = [[1, 7], [8, 14], [15, 21], [22, 28], [29, daysInMonth]]; const todayDate = today.getDate()
  const buckets = ranges.map(([start, end]) => ({ label: `${start}–${end}`, minutes: monthEntries.filter((entry) => { const day = fromDateKey(entry.date).getDate(); return day >= start && day <= end }).reduce((sum, entry) => sum + entry.minutes, 0), containsToday: monthKey === currentMonthKey && todayDate >= start && todayDate <= end }))
  const totalMinutes = monthEntries.reduce((sum, entry) => sum + entry.minutes, 0)
  return { totalMinutes, activeDays: new Set(monthEntries.map((entry) => entry.date)).size, averageMinutes: elapsedDays > 0 ? totalMinutes / elapsedDays : 0, buckets }
}
export function getLast14Days(entries: SessionEntry[], today: Date) { return Array.from({ length: 14 }, (_, index) => { const date = addDays(today, index - 13); const key = toDateKey(date); return { key, minutes: minutesForDate(entries, key) } }) }
