import { useState } from 'react'
import { ShieldOff, Shield, Instagram, Clock, X, Zap, ChevronRight } from 'lucide-react'

const APPS = [
  { id: 'instagram', name: 'Instagram', emoji: '📸', color: '#e1306c' },
  { id: 'tiktok',    name: 'TikTok',    emoji: '🎵', color: '#ff0050' },
  { id: 'youtube',   name: 'YouTube',   emoji: '▶️',  color: '#ff0000' },
  { id: 'twitter',   name: 'X / Twitter', emoji: '𝕏', color: '#aaa' },
  { id: 'snapchat',  name: 'Snapchat',  emoji: '👻', color: '#fffc00' },
]

function LockOverlay({ onClose, onOpenApp }) {
  const [countdown, setCountdown] = useState(null)

  function startCountdown() {
    setCountdown(10)
    const t = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(t); onOpenApp(); return null }
        return prev - 1
      })
    }, 1000)
  }

  return (
    <div
      className="fixed inset-0 z-[999] flex flex-col items-center justify-center text-center px-8"
      style={{ background: 'rgba(0,0,0,0.97)', backdropFilter: 'blur(12px)' }}
    >
      <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
        style={{ background: '#1c1c1c', border: '2px solid #2a2a2a' }}>
        <ShieldOff size={36} className="text-green-500" />
      </div>

      <h2 className="text-2xl font-bold text-white mb-2">Limit erreicht</h2>
      <p className="text-gray-400 text-sm mb-8 leading-relaxed">
        Dein Social Media Limit für heute ist aufgebraucht.<br />
        Zeit für echte Aktivitäten!
      </p>

      {/* Nearby suggestion */}
      <div className="w-full max-w-xs rounded-2xl p-4 mb-6 text-left"
        style={{ background: '#141414', border: '1px solid #2a2a2a' }}>
        <div className="text-xs text-green-500 font-medium mb-2 uppercase tracking-wide">In deiner Nähe</div>
        <div className="flex items-center gap-3">
          <div className="text-2xl">⚽</div>
          <div>
            <div className="text-white text-sm font-semibold">Basketball spielen</div>
            <div className="text-gray-500 text-xs">Auka Leipzig · 3 Personen dabei</div>
          </div>
          <ChevronRight size={16} className="text-gray-600 ml-auto flex-shrink-0" />
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          className="w-full py-3.5 rounded-2xl font-bold text-base"
          style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#000' }}
          onClick={onClose}
        >
          Aktivitäten entdecken
        </button>

        {countdown === null ? (
          <button
            className="w-full py-3 rounded-2xl text-sm font-medium"
            style={{ background: '#1c1c1c', color: '#555', border: '1px solid #2a2a2a' }}
            onClick={startCountdown}
          >
            App trotzdem öffnen
          </button>
        ) : (
          <div
            className="w-full py-3 rounded-2xl text-sm text-center"
            style={{ background: '#1c1c1c', color: '#666', border: '1px solid #2a2a2a' }}
          >
            Öffnet in {countdown} Sekunden…
          </div>
        )}
      </div>
    </div>
  )
}

export default function AppLock({ onNavigate }) {
  const [dailyLimit, setDailyLimit] = useState(60)
  const [usedMinutes, setUsedMinutes] = useState(38)
  const [blockedApps, setBlockedApps] = useState(['instagram', 'tiktok', 'youtube'])
  const [showOverlay, setShowOverlay] = useState(false)
  const [previewApp, setPreviewApp] = useState(null)

  const progress = Math.min((usedMinutes / dailyLimit) * 100, 100)
  const remaining = Math.max(dailyLimit - usedMinutes, 0)
  const isLimitReached = remaining <= 0

  const strokeDash = 2 * Math.PI * 54
  const strokeOffset = strokeDash * (1 - progress / 100)

  function toggleApp(id) {
    setBlockedApps(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    )
  }

  function testLock(app) {
    setPreviewApp(app)
    setShowOverlay(true)
  }

  return (
    <div className="pb-24 px-4 pt-5">
      {showOverlay && (
        <LockOverlay
          onClose={() => { setShowOverlay(false); onNavigate('entdecken') }}
          onOpenApp={() => setShowOverlay(false)}
        />
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">App Sperren</h1>
        <p className="text-gray-500 text-sm mt-1">Begrenze deine Social Media Zeit</p>
      </div>

      {/* Ring timer */}
      <div className="flex flex-col items-center mb-7">
        <div className="relative w-40 h-40">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="#1c1c1c" strokeWidth="10" />
            <circle
              cx="60" cy="60" r="54"
              fill="none"
              stroke={isLimitReached ? '#ef4444' : progress > 80 ? '#f97316' : '#22c55e'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={strokeDash}
              strokeDashoffset={strokeOffset}
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={`text-3xl font-bold ${isLimitReached ? 'text-red-400' : 'text-white'}`}>
              {remaining}
            </div>
            <div className="text-gray-500 text-xs">Min übrig</div>
          </div>
        </div>
        <div className="text-gray-500 text-sm mt-3">
          {usedMinutes} / {dailyLimit} Minuten genutzt
        </div>
      </div>

      {/* Limit slider */}
      <div className="rounded-2xl p-4 mb-4" style={{ background: '#141414', border: '1px solid #1e1e1e' }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-white text-sm font-semibold">Tageslimit</span>
          <span className="text-green-500 font-bold text-sm">{dailyLimit} Min</span>
        </div>
        <input
          type="range" min="15" max="180" step="15"
          value={dailyLimit}
          onChange={e => setDailyLimit(Number(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ background: `linear-gradient(to right, #22c55e ${(dailyLimit/180)*100}%, #2a2a2a ${(dailyLimit/180)*100}%)` }}
        />
        <div className="flex justify-between text-xs text-gray-600 mt-1.5">
          <span>15 Min</span><span>3 Std</span>
        </div>
      </div>

      {/* App list */}
      <div className="rounded-2xl overflow-hidden mb-4" style={{ background: '#141414', border: '1px solid #1e1e1e' }}>
        <div className="px-4 py-3 border-b" style={{ borderColor: '#1e1e1e' }}>
          <span className="text-white text-sm font-semibold">Gesperrte Apps</span>
        </div>
        {APPS.map((app, i) => {
          const blocked = blockedApps.includes(app.id)
          return (
            <div
              key={app.id}
              className="flex items-center gap-3 px-4 py-3"
              style={{ borderBottom: i < APPS.length - 1 ? '1px solid #1e1e1e' : 'none' }}
            >
              <div className="text-2xl w-8 text-center">{app.emoji}</div>
              <div className="flex-1">
                <div className="text-white text-sm font-medium">{app.name}</div>
              </div>
              <button
                onClick={() => testLock(app.id)}
                className="text-xs px-2 py-1 rounded-lg mr-2"
                style={{ background: '#1c1c1c', color: '#555' }}
              >
                Test
              </button>
              {/* Toggle switch */}
              <button
                onClick={() => toggleApp(app.id)}
                className="relative w-11 h-6 rounded-full transition-all flex-shrink-0"
                style={{ background: blocked ? '#22c55e' : '#2a2a2a' }}
              >
                <div
                  className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all"
                  style={{ left: blocked ? '22px' : '2px' }}
                />
              </button>
            </div>
          )
        })}
      </div>

      {/* Sperren info */}
      <div
        className="rounded-2xl p-4 flex items-start gap-3"
        style={{ background: '#14532d22', border: '1px solid #14532d' }}
      >
        <Shield size={18} className="text-green-500 flex-shrink-0 mt-0.5" />
        <p className="text-green-400 text-xs leading-relaxed">
          Wenn dein Limit erreicht ist, erscheint ein Sperr-Overlay mit echten Aktivitäten in deiner Nähe. Du kannst die App nach 10 Sekunden trotzdem öffnen.
        </p>
      </div>
    </div>
  )
}
