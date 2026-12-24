import type { SoundPreset } from '@/types'

let audioContext: AudioContext | null = null
let softClick: HTMLAudioElement | null = null

function getContext(): AudioContext | null {
  try {
    audioContext ??= new AudioContext()
    if (audioContext.state === 'suspended') void audioContext.resume()
    return audioContext
  } catch {
    return null
  }
}

function playSoftClick(): void {
  softClick ??= new Audio('./sounds/soft-click.mp3')
  softClick.preload = 'auto'
  softClick.volume = 0.65
  softClick.currentTime = 0
  void softClick.play().catch(() => {})
}

function tone(context: AudioContext, frequency: number, endFrequency: number, duration: number, volume: number, type: OscillatorType, delay = 0) {
  const start = context.currentTime + delay
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.01)
}

export function playClick(preset: SoundPreset): void {
  if (preset === 'off') return
  if (preset === 'soft') {
    playSoftClick()
    return
  }

  const context = getContext()
  if (!context) return
  if (preset === 'wood') {
    tone(context, 290, 155, 0.085, 0.055, 'triangle')
    tone(context, 145, 110, 0.055, 0.02, 'sine')
  } else {
    tone(context, 880, 840, 0.18, 0.032, 'sine')
    tone(context, 1320, 1240, 0.14, 0.014, 'sine', 0.012)
  }
}
