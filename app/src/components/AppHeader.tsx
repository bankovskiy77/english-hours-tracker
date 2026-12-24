interface AppHeaderProps { title: string }
export function AppHeader({ title }: AppHeaderProps) {
  return <header className="app-header"><div className="ornament" aria-hidden="true"><span /><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5c.7 6.4 4.1 9.8 10.5 10.5-6.4.7-9.8 4.1-10.5 10.5C11.3 16.1 7.9 12.7 1.5 12 7.9 11.3 11.3 7.9 12 1.5Z" /></svg><span /></div><p className="overline">Comprehensible input</p><h1 className="app-title">{title}</h1></header>
}
