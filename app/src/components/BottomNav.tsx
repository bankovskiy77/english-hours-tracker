import { ChartNoAxesColumn, House, Settings } from 'lucide-react'
import type { AppTab } from '@/types'
interface BottomNavProps { activeTab: AppTab; onChange: (tab: AppTab) => void }
const items = [{ id: 'home' as const, label: 'Главная', icon: House }, { id: 'stats' as const, label: 'Статистика', icon: ChartNoAxesColumn }, { id: 'settings' as const, label: 'Настройки', icon: Settings }]
export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return <nav className="bottom-nav" aria-label="Основная навигация">{items.map(({ id, label, icon: Icon }) => <button key={id} type="button" className={activeTab === id ? 'nav-item active' : 'nav-item'} aria-current={activeTab === id ? 'page' : undefined} onClick={() => onChange(id)}><Icon size={23} strokeWidth={activeTab === id ? 2.4 : 2} aria-hidden="true" /><span>{label}</span></button>)}</nav>
}
