import { Home, Compass, Map, ShieldOff, User } from 'lucide-react'

const TABS = [
  { id: 'home',      label: 'Home',      Icon: Home },
  { id: 'entdecken', label: 'Entdecken', Icon: Compass },
  { id: 'karte',     label: 'Karte',     Icon: Map },
  { id: 'sperren',   label: 'Sperren',   Icon: ShieldOff },
  { id: 'profil',    label: 'Profil',    Icon: User },
]

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50"
      style={{ background: '#0f0f0f', borderTop: '1px solid #1e1e1e' }}>
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all"
              style={{ minWidth: 56 }}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.5 : 1.8}
                style={{ color: isActive ? '#22c55e' : '#555' }}
              />
              <span
                className="text-xs font-medium"
                style={{ color: isActive ? '#22c55e' : '#555' }}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
