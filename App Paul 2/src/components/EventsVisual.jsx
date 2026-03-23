import { MapPin, Users, Calendar } from 'lucide-react'
import { CATEGORIES } from '../data/mockData'

function getCategoryInfo(categoryId) {
  return CATEGORIES.find(c => c.id === categoryId) || CATEGORIES[CATEGORIES.length - 1]
}

function getDaysUntil(dateStr, timeStr) {
  const eventDate = new Date(`${dateStr}T${timeStr}`)
  const now = new Date()
  const diff = Math.ceil((eventDate - now) / (1000 * 60 * 60 * 24))
  if (diff < 0) return null
  if (diff === 0) return 'Heute'
  if (diff === 1) return 'Morgen'
  return `in ${diff} Tagen`
}

function MiniEventBar({ event, users }) {
  const category = getCategoryInfo(event.category)
  const daysUntil = getDaysUntil(event.date, event.time)
  const creator = users.find(u => u.id === event.creatorId)

  if (daysUntil === null) return null

  const isUrgent = daysUntil === 'Heute' || daysUntil === 'Morgen'

  return (
    <div
      className="rounded-xl p-3 border-l-4 mb-2 bg-white shadow-sm hover:shadow-md transition-shadow"
      style={{ borderLeftColor: category.color }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-base">{category.emoji}</span>
            <span className="font-semibold text-gray-800 text-sm truncate">{event.title}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin size={10} className="flex-shrink-0" style={{ color: category.color }} />
            <span className="truncate">{event.location}</span>
          </div>
          <div className="flex items-center gap-3 mt-1.5">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Users size={10} />
              <span>{event.attendees.length}</span>
            </div>
            <div
              className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
                isUrgent ? 'text-white' : 'text-gray-600 bg-gray-100'
              }`}
              style={isUrgent ? { backgroundColor: category.color } : {}}
            >
              {daysUntil}
            </div>
          </div>
        </div>
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
          style={{ backgroundColor: creator?.color }}
        >
          {creator?.avatar}
        </div>
      </div>
    </div>
  )
}

function CategoryStat({ category, events }) {
  const count = events.filter(e => e.category === category.id).length
  if (count === 0) return null
  const max = 10
  const pct = Math.min((count / max) * 100, 100)

  return (
    <div className="mb-2">
      <div className="flex items-center justify-between text-xs mb-1">
        <div className="flex items-center gap-1.5">
          <span>{category.emoji}</span>
          <span className="text-gray-600">{category.label}</span>
        </div>
        <span className="font-medium text-gray-700">{count}</span>
      </div>
      <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: category.color }}
        />
      </div>
    </div>
  )
}

export default function EventsVisual({ events, users, currentUser }) {
  const upcomingEvents = events
    .filter(e => {
      const eventDate = new Date(`${e.date}T${e.time}`)
      return eventDate >= new Date()
    })
    .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))
    .slice(0, 8)

  const myEvents = upcomingEvents.filter(e => e.attendees.includes(currentUser.id))

  const totalAttendees = [...new Set(events.flatMap(e => e.attendees))].length

  return (
    <div className="flex flex-col gap-4">
      {/* Stats Card */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white">
        <div className="text-sm font-medium opacity-80 mb-3">Leipzig im Überblick</div>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <div className="text-2xl font-bold">{events.length}</div>
            <div className="text-xs opacity-70 mt-0.5">Events</div>
          </div>
          <div className="text-center border-x border-white/20">
            <div className="text-2xl font-bold">{users.length}</div>
            <div className="text-xs opacity-70 mt-0.5">Nutzer</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{myEvents.length}</div>
            <div className="text-xs opacity-70 mt-0.5">Meine</div>
          </div>
        </div>
      </div>

      {/* Upcoming Events Timeline */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <Calendar size={15} className="text-blue-500" />
          <h3 className="font-semibold text-gray-800 text-sm">Nächste Events</h3>
        </div>
        {upcomingEvents.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Keine kommenden Events</p>
        ) : (
          <div className="overflow-y-auto" style={{ maxHeight: '280px' }}>
            {upcomingEvents.map(ev => (
              <MiniEventBar key={ev.id} event={ev} users={users} />
            ))}
          </div>
        )}
      </div>

      {/* Category Stats */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <h3 className="font-semibold text-gray-800 text-sm mb-3">Kategorien</h3>
        {CATEGORIES.map(cat => (
          <CategoryStat key={cat.id} category={cat} events={events} />
        ))}
      </div>

      {/* My Events */}
      {myEvents.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: currentUser.color }}
            >
              {currentUser.avatar}
            </div>
            <h3 className="font-semibold text-gray-800 text-sm">Deine Events</h3>
          </div>
          <div className="flex flex-col gap-2">
            {myEvents.slice(0, 4).map(ev => {
              const cat = getCategoryInfo(ev.category)
              return (
                <div
                  key={ev.id}
                  className="flex items-center gap-2 text-sm"
                >
                  <span className="text-base">{cat.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-800 truncate text-xs">{ev.title}</div>
                    <div className="text-xs text-gray-400">{ev.location}</div>
                  </div>
                  <div
                    className="text-xs px-1.5 py-0.5 rounded-full text-white font-medium flex-shrink-0"
                    style={{ backgroundColor: cat.color }}
                  >
                    {new Date(ev.date).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
