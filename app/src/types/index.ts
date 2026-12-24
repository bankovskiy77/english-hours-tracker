export type PracticeType = 'video' | 'audio' | 'reading' | 'speaking'
export type SoundPreset = 'off' | 'soft' | 'wood' | 'chime'
export interface SessionEntry { id: string; date: string; minutes: number; type: PracticeType; title: string; createdAt: string }
export interface AppSettings { initialMinutes: number; monthlyGoalMinutes: number; sound: SoundPreset; vibration: boolean }
export interface AppData { version: 1; entries: SessionEntry[]; settings: AppSettings }
export type AppTab = 'home' | 'stats' | 'settings'
export const PRACTICE_LABELS: Record<PracticeType, string> = { video: 'Видео', audio: 'Аудио', reading: 'Чтение', speaking: 'Разговор' }
export const SOUND_LABELS: Record<SoundPreset, string> = { off: 'Без звука', soft: 'Нежный щелчок', wood: 'Деревянный отклик', chime: 'Тихий колокольчик' }
