import { useState, useEffect, useRef } from 'react'
import { Zap, Plus, MapPin, Clock, Users, ChevronRight } from 'lucide-react'
import { CATEGORIES } from '../data/mockData'
import L from 'leaflet'

const LEIPZIG_CENTER = [51.3397, 12.3731]

function getCategoryColor(id) {
  return CATEGORIES.find(c => c.id === id)?.color || '#22c55e'
}
function getCategoryEmoji(id) {
  return CATEGORIES.find(c => c.id === id)?.emoji || '📌'
}

function FriendBubble({ user, hasTime, isActive, activity, onClick }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1.5 flex-shrink-0">
      <div className="relative">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-sm border-2"
          style={{
            backgroundColor: user.color,
            borderColor: isActive ? '#22c55e' : hasTime ? '#eab308' : '#2a2a2a',
          }}
        >
          {user.avatar}
        </div>
        {/* Status indicator */}
        {isActive && (
          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center border-2 border-[#0a0a0a] text-xs">
            {activity ? getCategoryEmoji(activity) : '🟢'}
          </div>
        )}
        {!isActive && hasTime && (
          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center border-2 border-[#0a0a0a]">
            <Zap size={10} className="text-black" fill="black" />
          </div>
        )}
      </div>
      <span className="text-xs text-gray-400 max-w-[56px] truncate">{user.name.split(' ')[0]}</span>
    </button>
  )
}

function MiniMap({ events }) {
  const ref = useRef(null)
  const mapRef = useRef(null)

  useEffect(() => {
    if (mapRef.current) return
    const map = L.map(ref.current, {
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
    }).setView(LEIPZIG_CENTER, 13)
    mapRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map)

    events.filter(e => e.lat && e.lng).forEach(ev => {
      const cat = CATEGORIES.find(c => c.id === ev.category)
      L.circleMarker([ev.lat, ev.lng], {
        radius: 7, color: '#000', weight: 1.5,
        fillColor: cat?.color || '#22c55e', fillOpacity: 1,
      }).addTo(map)
    })

    setTimeout(() => {
      map.invalidateSize({ animate: false })
      map.setView(LEIPZIG_CENTER, 13, { animate: false })
    }, 150)

    return () => { map.remove(); mapRef.current = null }
  }, [])

  return (
    <div
      ref={ref}
      className="w-full rounded-xl overflow-hidden"
      style={{ height: 140, position: 'relative' }}
    />
  )
}

export default function HomeScreen({ currentUser, users, events, messages, onTabChange }) {
  const [hasTime, setHasTime] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)

  // Simulate friend statuses
  const friendStatuses = {
    u2: { hasTime: true, isActive: false },
    u3: { isActive: true, activity: 'sport' },
    u4: { hasTime: false, isActive: false },
    u5: { hasTime: true, isActive: false },
  }

  const otherUsers = users.filter(u => u.id !== currentUser.id)
  const unreadCount = messages.filter(m => m.receiverId === currentUser.id && !m.read).length

  useEffect(() => {
    if (!hasTime) return
    setTimeLeft(60)
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(t); setHasTime(false); return 0 }
        return prev - 1
      })
    }, 60000)
    return () => clearInterval(t)
  }, [hasTime])

  const nearbyEvents = events
    .filter(e => new Date(`${e.date}T${e.time}`) >= new Date())
    .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))
    .slice(0, 3)

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-5 pb-3">
        <div>
          <div className="text-xs text-gray-500 font-medium">Leipzig</div>
          <h1 className="text-2xl font-bold text-white">
            Hey {currentUser.name.split(' ')[0]} 👋
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <div className="w-6 h-6 rounded-full bg-green-500 text-black text-xs font-bold flex items-center justify-center">
              {unreadCount}
            </div>
          )}
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ backgroundColor: currentUser.color }}
          >
            {currentUser.avatar}
          </div>
        </div>
      </div>

      {/* "Ich habe Zeit" Button */}
      <div className="px-4 mb-5">
        <button
          onClick={() => setHasTime(v => !v)}
          className="w-full py-3.5 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2"
          style={{
            background: hasTime
              ? 'linear-gradient(135deg, #22c55e, #16a34a)'
              : 'linear-gradient(135deg, #1c1c1c, #141414)',
            border: hasTime ? 'none' : '1px solid #2a2a2a',
            color: hasTime ? '#000' : '#666',
          }}
        >
          <Zap size={18} fill={hasTime ? '#000' : 'none'} />
          {hasTime
            ? `Ich habe Zeit! · ${timeLeft || 60} Min`
            : 'Ich habe Zeit — zeig es deinen Freunden'}
        </button>
      </div>

      {/* Friends Row */}
      <div className="px-4 mb-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-white">Freunde</span>
          <button className="flex items-center gap-1 text-xs text-green-500">
            <Plus size={13} />
            Hinzufügen
          </button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-1">
          {otherUsers.map(user => {
            const status = friendStatuses[user.id] || {}
            return (
              <FriendBubble
                key={user.id}
                user={user}
                hasTime={status.hasTime}
                isActive={status.isActive}
                activity={status.activity}
                onClick={() => {}}
              />
            )
          })}
        </div>
      </div>

      {/* Mini Map */}
      <div className="px-4 mb-5">
        <button
          className="w-full relative rounded-2xl overflow-hidden"
          onClick={() => onTabChange('karte')}
          style={{ border: '1px solid #2a2a2a' }}
        >
          <MiniMap events={events} />
          <div className="absolute inset-0 flex items-end p-3"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)' }}>
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-1.5">
                <MapPin size={14} className="text-green-400" />
                <span className="text-white text-sm font-medium">{events.length} Aktivitäten in der Nähe</span>
              </div>
              <div className="flex items-center gap-1 text-green-400 text-xs font-medium">
                Karte öffnen <ChevronRight size={13} />
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Nearby Events */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-white">In der Nähe</span>
          <button className="text-xs text-green-500 flex items-center gap-1" onClick={() => onTabChange('entdecken')}>
            Alle <ChevronRight size={13} />
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {nearbyEvents.map(ev => {
            const cat = CATEGORIES.find(c => c.id === ev.category)
            const creator = users.find(u => u.id === ev.creatorId)
            return (
              <div
                key={ev.id}
                className="flex items-center gap-3 p-3 rounded-2xl"
                style={{ background: '#141414', border: '1px solid #1e1e1e' }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                  style={{ background: cat?.color + '22' }}
                >
                  {cat?.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white text-sm truncate">{ev.title}</div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin size={10} /> {ev.location}
                    </span>
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Users size={10} /> {ev.attendees.length}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div
                    className="text-xs font-medium px-2 py-0.5 rounded-full"
                    style={{ background: cat?.color + '22', color: cat?.color }}
                  >
                    {new Date(ev.date).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
