import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react'
import { EntryDialog } from '@/components/EntryDialog'
import { formatDuration, formatHours, formatShortDate, getLast14Days, getMonthKey, getMonthLabel, getMonthStats, getStreak, getTotalMinutes, plural, shiftMonth } from '@/lib/stats'
import { PRACTICE_LABELS, type AppData, type PracticeType } from '@/types'
interface StatsPageProps { data: AppData; today: Date; onUpdate: (id: string, minutes: number, type: PracticeType, title: string) => void; onDelete: (id: string) => void }
export function StatsPage({ data, today, onUpdate, onDelete }: StatsPageProps) {
  const currentMonth = getMonthKey(today)
  const [selectedMonth, setSelectedMonth] = useState(currentMonth)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [visibleCount, setVisibleCount] = useState(10)
  const monthStats = getMonthStats(data.entries, selectedMonth, today)
  const totalMinutes = getTotalMinutes(data)
  const activeDays = new Set(data.entries.map((entry) => entry.date)).size
  const streak = getStreak(data.entries, today)
  const last14Days = getLast14Days(data.entries, today)
  const maxBucket = Math.max(60, ...monthStats.buckets.map((bucket) => bucket.minutes))
  const maxDay = Math.max(60, ...last14Days.map((day) => day.minutes))
  const goal = data.settings.monthlyGoalMinutes
  const goalProgress = goal > 0 ? Math.min(100, (monthStats.totalMinutes / goal) * 100) : 0
  const sortedEntries = useMemo(() => [...data.entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [data.entries])
  const editingEntry = data.entries.find((entry) => entry.id === editingId) ?? null
  return <div className="page-content stats-page">
    <section aria-labelledby="month-title">
      <div className="month-heading">
        <button type="button" className="icon-button" aria-label="Предыдущий месяц" onClick={() => setSelectedMonth((month) => shiftMonth(month, -1))}><ChevronLeft size={22} aria-hidden="true" /></button>
        <h2 id="month-title">{getMonthLabel(selectedMonth)}</h2>
        <button type="button" className="icon-button" aria-label="Следующий месяц" disabled={selectedMonth >= currentMonth} onClick={() => setSelectedMonth((month) => shiftMonth(month, 1))}><ChevronRight size={22} aria-hidden="true" /></button>
      </div>
      <p className="month-total">{formatHours(monthStats.totalMinutes)} ч за месяц</p>
      <div className="chart-card month-chart-card"><div className="month-chart">{monthStats.buckets.map((bucket) => <div className="chart-column" key={bucket.label} aria-label={`${bucket.label}: ${formatDuration(bucket.minutes)}`}><div className="chart-bar-track"><div className={bucket.containsToday ? 'chart-bar current' : 'chart-bar'} style={{ height: `${bucket.minutes > 0 ? Math.max(10, (bucket.minutes / maxBucket) * 100) : 5}%` }} /></div><span className={bucket.containsToday ? 'current-label' : ''}>{bucket.label}</span></div>)}</div></div>
    </section>
    {goal > 0 && <section aria-labelledby="month-goal-title"><div className="section-heading compact"><h2 id="month-goal-title">Цель месяца</h2><span>{formatHours(monthStats.totalMinutes)} из {formatHours(goal)} ч</span></div><div className="goal-card"><div className="progress-track" role="progressbar" aria-label="Цель месяца" aria-valuemin={0} aria-valuemax={Math.round(goal / 60)} aria-valuenow={Math.round(monthStats.totalMinutes / 60)}><div className="progress-fill" style={{ width: `${goalProgress}%` }} /></div><p className="goal-remaining">{monthStats.totalMinutes >= goal ? 'Месячная цель достигнута!' : `Осталось ${formatHours(goal - monthStats.totalMinutes)} ч до цели`}</p></div></section>}
    <section aria-labelledby="totals-title"><h2 className="section-kicker" id="totals-title">Итоги</h2><div className="stats-summary-grid">
      <div className="summary-card"><strong>{formatHours(totalMinutes)} ч</strong><span>всего часов</span></div>
      <div className="summary-card"><strong>{activeDays}</strong><span>{plural(activeDays, ['день', 'дня', 'дней'])} с записями</span></div>
      <div className="summary-card"><strong>{formatHours(monthStats.averageMinutes)} ч</strong><span>среднее в день</span></div>
      <div className="summary-card highlighted"><strong>{streak}</strong><span>{plural(streak, ['день', 'дня', 'дней'])} подряд</span></div>
    </div></section>
    <section aria-labelledby="last-weeks-title"><h2 className="section-kicker" id="last-weeks-title">Последние две недели</h2><div className="fourteen-days">{last14Days.map((day) => { const level = day.minutes === 0 ? 0 : Math.max(1, Math.ceil((day.minutes / maxDay) * 4)); return <span key={day.key} className={`day-dot level-${level}`} title={`${formatShortDate(day.key)}: ${formatDuration(day.minutes)}`} aria-label={`${formatShortDate(day.key)}: ${formatDuration(day.minutes)}`} /> })}</div><p className="chart-caption">14 дней · чем ярче, тем больше часов</p></section>
    <section className="history-section" aria-labelledby="history-title"><div className="section-heading"><h2 id="history-title">История записей</h2><span>{data.entries.length}</span></div>
      {sortedEntries.length === 0 ? <div className="empty-state"><strong>Записей пока нет</strong><p>Добавьте первые часы на главной — здесь появится история.</p></div> : <div className="history-list">{sortedEntries.slice(0, visibleCount).map((entry) => <article className="history-item" key={entry.id}><div><strong>{PRACTICE_LABELS[entry.type]} · {formatDuration(entry.minutes)}</strong><p>{formatShortDate(entry.date)}{entry.title ? ` · ${entry.title}` : ''}</p></div><button type="button" className="icon-button" aria-label={`Изменить запись ${formatShortDate(entry.date)}`} onClick={() => setEditingId(entry.id)}><Pencil size={18} aria-hidden="true" /></button></article>)}{visibleCount < sortedEntries.length && <button type="button" className="secondary-button" onClick={() => setVisibleCount((count) => count + 10)}>Показать ещё</button>}</div>}
    </section>
    {editingEntry && <EntryDialog open={Boolean(editingEntry)} onOpenChange={(open) => { if (!open) setEditingId(null) }} initialMinutes={editingEntry.minutes} initialType={editingEntry.type} initialTitle={editingEntry.title} heading="Изменить запись" description={`${formatShortDate(editingEntry.date)}. Дата записи остаётся прежней.`} onApply={(minutes, type, title) => onUpdate(editingEntry.id, minutes, type, title)} onDelete={() => onDelete(editingEntry.id)} />}
  </div>
}
