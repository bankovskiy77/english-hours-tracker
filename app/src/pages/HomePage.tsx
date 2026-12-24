import { useMemo, useState } from 'react'
import { ChevronDown, Minus, Plus } from 'lucide-react'
import { EntryDialog } from '@/components/EntryDialog'
import {
  formatDuration,
  formatHours,
  getStreak,
  getTodayLabel,
  getWeekDays,
  minutesForDate,
  plural,
  toDateKey,
} from '@/lib/stats'
import { PRACTICE_LABELS, type PracticeType, type SessionEntry } from '@/types'

interface HomePageProps {
  entries: SessionEntry[]
  initialMinutes: number
  today: Date
  onAdd: (minutes: number, type: PracticeType, title: string) => void
  onOpenStats: () => void
}

const weekDayFormatter = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' })

export function HomePage({ entries, initialMinutes, today, onAdd, onOpenStats }: HomePageProps) {
  const [draftMinutes, setDraftMinutes] = useState(0)
  const [type, setType] = useState<PracticeType>('video')
  const [title, setTitle] = useState('')
  const [detailsOpen, setDetailsOpen] = useState(false)
  const todayKey = toDateKey(today)
  const todayMinutes = minutesForDate(entries, todayKey)
  const weekDays = useMemo(() => getWeekDays(today), [today])
  const weekValues = weekDays.map((date) => ({
    date,
    key: toDateKey(date),
    minutes: minutesForDate(entries, toDateKey(date)),
  }))
  const weekMinutes = weekValues.reduce((sum, day) => sum + day.minutes, 0)
  const totalMinutes = initialMinutes + entries.reduce((sum, entry) => sum + entry.minutes, 0)
  const streak = getStreak(entries, today)
  const progress = Math.min(100, (totalMinutes / (1000 * 60)) * 100)
  const remaining = Math.max(0, 1000 * 60 - totalMinutes)
  const maxWeekValue = Math.max(60, ...weekValues.map((day) => day.minutes))
  const displayedMinutes = todayMinutes + draftMinutes

  function addDraft(amount: number) {
    setDraftMinutes((current) => Math.min(1440, Math.max(0, current + amount)))
  }

  function saveEntry() {
    if (draftMinutes <= 0) return
    onAdd(draftMinutes, type, title.trim())
    setDraftMinutes(0)
    setType('video')
    setTitle('')
  }

  return (
    <div className="page-content home-page">
      <section className="week-strip" aria-label="Текущая неделя">
        {weekValues.map(({ date, key, minutes }) => (
          <div key={key} className={key === todayKey ? 'week-day today' : 'week-day'}>
            <span>{weekDayFormatter.format(date).replace('.', '')}</span>
            <strong>{minutes > 0 ? formatHours(minutes) : '—'}</strong>
          </div>
        ))}
      </section>

      <section className="entry-card" aria-labelledby="today-entry-title">
        <div className="entry-date" id="today-entry-title">
          <span aria-hidden="true" />
          <p>Сегодня · {getTodayLabel(today)}</p>
          <span aria-hidden="true" />
        </div>

        <div className="entry-counter">
          <button
            type="button"
            className="round-button minus-button"
            aria-label="Убавить 15 минут"
            disabled={draftMinutes <= 0}
            onClick={() => addDraft(-15)}
          >
            <Minus size={28} aria-hidden="true" />
          </button>
          <div className="counter-value" aria-live="polite">
            <div>
              <strong>{formatHours(displayedMinutes)}</strong>
              <span>ч</span>
            </div>
            <p>часов сегодня</p>
          </div>
          <button
            type="button"
            className="round-button plus-button"
            aria-label="Добавить 15 минут"
            disabled={draftMinutes >= 1440}
            onClick={() => addDraft(15)}
          >
            <Plus size={30} aria-hidden="true" />
          </button>
        </div>

        <div className="draft-explanation" aria-live="polite">
          {draftMinutes > 0
            ? `Добавится ${formatDuration(draftMinutes)} · уже сохранено ${formatDuration(todayMinutes)}`
            : 'Быстрая запись видео — без лишних полей'}
        </div>

        <div className="quick-actions" aria-label="Быстрое добавление">
          <button type="button" onClick={() => addDraft(15)} disabled={draftMinutes >= 1440}>+15 мин</button>
          <button type="button" onClick={() => addDraft(30)} disabled={draftMinutes >= 1440}>+30 мин</button>
          <button type="button" onClick={() => addDraft(60)} disabled={draftMinutes >= 1440}>+1 ч</button>
        </div>

        <button type="button" className="details-trigger" onClick={() => setDetailsOpen(true)}>
          <span>Детали: {PRACTICE_LABELS[type]}{title ? ` · ${title}` : ''}</span>
          <ChevronDown size={17} aria-hidden="true" />
        </button>

        <button type="button" className="gold-button save-entry" disabled={draftMinutes <= 0} onClick={saveEntry}>
          Сохранить
        </button>
      </section>

      <section className="goal-section" aria-labelledby="goal-title">
        <div className="section-heading compact">
          <h2 id="goal-title">Путь к 1000 часам</h2>
          <span>{Math.floor(progress)}%</span>
        </div>
        <div className="goal-card">
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Прогресс до 1000 часов"
            aria-valuemin={0}
            aria-valuemax={1000}
            aria-valuenow={Math.min(1000, Math.floor(totalMinutes / 60))}
          >
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="goal-labels">
            <span>{formatHours(totalMinutes)} ч накоплено</span>
            <span>{remaining > 0 ? `осталось ${formatHours(remaining)} ч` : 'Цель достигнута!'}</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="week-stats-title">
        <div className="section-heading">
          <h2 id="week-stats-title">Статистика недели</h2>
          <button type="button" className="text-button" onClick={onOpenStats}>Весь месяц</button>
        </div>
        <div className="chart-card">
          <div className="week-chart">
            {weekValues.map(({ date, key, minutes }) => (
              <div className="chart-column" key={key} aria-label={`${weekDayFormatter.format(date)}: ${formatDuration(minutes)}`}>
                <div className="chart-bar-track">
                  <div
                    className={key === todayKey ? 'chart-bar current' : 'chart-bar'}
                    style={{ height: `${minutes > 0 ? Math.max(10, (minutes / maxWeekValue) * 100) : 5}%` }}
                  />
                </div>
                <span>{weekDayFormatter.format(date).replace('.', '')}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="summary-grid" aria-label="Итоги">
        <div className="summary-card">
          <strong>{formatHours(weekMinutes)} ч</strong>
          <span>эта неделя</span>
        </div>
        <div className="summary-card">
          <strong>{formatHours(totalMinutes)} ч</strong>
          <span>всего часов</span>
        </div>
        <div className="summary-card highlighted">
          <strong>{streak}</strong>
          <span>{plural(streak, ['день', 'дня', 'дней'])} подряд</span>
        </div>
      </section>

      {detailsOpen && <EntryDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        initialMinutes={draftMinutes}
        initialType={type}
        initialTitle={title}
        heading="Детали занятия"
        description="Видео выбрано по умолчанию. Здесь можно указать другой тип, точное время и название контента."
        onApply={(minutes, practice, contentTitle) => {
          setDraftMinutes(minutes)
          setType(practice)
          setTitle(contentTitle)
        }}
      />}
    </div>
  )
}
