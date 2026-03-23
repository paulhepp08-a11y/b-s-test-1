import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { CATEGORIES } from '../data/mockData'

const LEIPZIG_CENTER = [51.3397, 12.3731]
const FILTERS = [
  { id: 'alle', label: 'Alle' },
  ...CATEGORIES.map(c => ({ id: c.id, label: c.label, emoji: c.emoji })),
]

export default function MapView({ events, users, currentUser }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const [activeFilter, setActiveFilter] = useState('alle')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const markersRef = useRef([])

  useEffect(() => {
    if (mapRef.current) return
    const el = containerRef.current
    if (!el) return

    // Use explicit pixel height so Leaflet reads correct dimensions immediately
    const h = window.innerHeight - 48 - 65
    el.style.height = h + 'px'

    const map = L.map(el, { zoomControl: false })
    mapRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(map)

    L.control.zoom({ position: 'bottomright' }).addTo(map)

    map.setView(LEIPZIG_CENTER, 13)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Update markers when filter or events change
  useEffect(() => {
    if (!mapRef.current) return
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    const filtered = activeFilter === 'alle' ? events : events.filter(e => e.category === activeFilter)

    filtered.filter(ev => ev.lat && ev.lng).forEach(ev => {
      const cat = CATEGORIES.find(c => c.id === ev.category)
      const now = new Date()
      const evTime = new Date(`${ev.date}T${ev.time}`)
      const isNow = evTime <= now && now - evTime < 3 * 60 * 60 * 1000
      const isLater = evTime > now
      const statusColor = isNow ? '#22c55e' : isLater ? '#f97316' : '#555'

      const m = L.circleMarker([ev.lat, ev.lng], {
        radius: 12,
        color: statusColor,
        weight: 2.5,
        fillColor: cat?.color || '#22c55e',
        fillOpacity: 0.9,
      })

      m.bindPopup(`
        <div style="min-width:160px;font-family:system-ui">
          <div style="font-weight:700;font-size:14px">${cat?.emoji} ${ev.title}</div>
          <div style="color:#aaa;font-size:12px;margin-top:2px">${ev.location}</div>
          <div style="color:#aaa;font-size:11px;margin-top:2px">${ev.date} · ${ev.time} Uhr</div>
          <div style="display:flex;align-items:center;gap:6px;margin-top:6px">
            <div style="width:8px;height:8px;border-radius:50%;background:${statusColor}"></div>
            <span style="font-size:11px;color:#ccc">${ev.attendees.length} dabei</span>
          </div>
        </div>
      `)

      m.on('click', () => setSelectedEvent(ev))
      m.addTo(mapRef.current)
      markersRef.current.push(m)
    })
  }, [events, activeFilter])

  const selectedCat = selectedEvent ? CATEGORIES.find(c => c.id === selectedEvent.category) : null
  const isAttending = selectedEvent?.attendees.includes(currentUser.id)

  return (
    <>
      {/* Map fills the viewport between the header (48px) and bottom nav (65px).
          position: fixed ensures Leaflet always reads correct pixel dimensions. */}
      <div
        style={{
          position: 'fixed',
          top: 48,
          left: 0,
          right: 0,
          bottom: 65,
          zIndex: 1,
        }}
      >
        <div ref={containerRef} style={{ width: '100%' }} />

        {/* Filter bar overlaid */}
        <div
          className="absolute top-0 left-0 right-0 z-10 px-3 py-2 flex gap-2 overflow-x-auto"
          style={{ background: 'linear-gradient(to bottom, rgba(10,10,10,0.95) 0%, transparent 100%)' }}
        >
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{
                background: activeFilter === f.id ? '#22c55e' : '#1c1c1c',
                color: activeFilter === f.id ? '#000' : '#aaa',
                border: `1px solid ${activeFilter === f.id ? '#22c55e' : '#2a2a2a'}`,
              }}
            >
              {f.emoji && <span>{f.emoji}</span>}
              {f.label}
            </button>
          ))}
        </div>

        {/* Selected event overlay */}
        {selectedEvent && (
          <div
            className="absolute bottom-0 left-0 right-0 p-4 z-10 animate-slide-in"
            style={{ background: '#141414', borderTop: '1px solid #2a2a2a', borderRadius: '20px 20px 0 0' }}
          >
            <div className="flex items-start gap-3 mb-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{ background: selectedCat?.color + '22' }}
              >
                {selectedCat?.emoji}
              </div>
              <div className="flex-1">
                <div className="font-bold text-white text-base">{selectedEvent.title}</div>
                <div className="text-gray-400 text-sm">{selectedEvent.location}</div>
                <div className="text-gray-500 text-xs mt-0.5">{selectedEvent.date} · {selectedEvent.time} Uhr</div>
              </div>
              <button onClick={() => setSelectedEvent(null)} className="text-gray-500 text-xl leading-none">×</button>
            </div>
            <div className="flex gap-2">
              <button
                className="flex-1 py-2.5 rounded-xl font-semibold text-sm"
                style={{ background: isAttending ? '#14532d' : '#22c55e', color: isAttending ? '#22c55e' : '#000' }}
              >
                {isAttending ? '✓ Dabei' : 'Teilnehmen'}
              </button>
              <button
                className="px-4 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: '#1c1c1c', color: '#aaa', border: '1px solid #2a2a2a' }}
              >
                Teilen
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
