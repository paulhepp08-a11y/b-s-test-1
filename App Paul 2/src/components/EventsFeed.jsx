import { useState } from 'react'
import { MapPin, Clock, Users, MessageCircle, Check } from 'lucide-react'
import { CATEGORIES } from '../data/mockData'

function formatDate(dateStr, timeStr) {
  const date = new Date(`${dateStr}T${timeStr}`)
  return date.toLocaleDateString('de-DE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }) + ' · ' + timeStr + ' Uhr'
}

function getCategoryInfo(categoryId) {
  return CATEGORIES.find(c => c.id === categoryId) || CATEGORIES[CATEGORIES.length - 1]
}

function EventCard({ event, currentUser, users, onToggleAttendance, onContactUser }) {
  const creator = users.find(u => u.id === event.creatorId)
  const category = getCategoryInfo(event.category)
  const isAttending = event.attendees.includes(currentUser.id)
  const isOwner = event.creatorId === currentUser.id
  const attendeeUsers = event.attendees.map(id => users.find(u => u.id === id)).filter(Boolean)

  return (
    <div
      className="rounded-2xl p-4 animate-slide-in"
      style={{ background: '#141414', border: '1px solid #1e1e1e' }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style={{ backgroundColor: creator?.color }}
          >
            {creator?.avatar}
          </div>
          <div>
            <div className="font-medium text-white text-sm">{creator?.name}</div>
            <div className="text-xs text-gray-600">
              {new Date(event.createdAt).toLocaleDateString('de-DE')}
            </div>
          </div>
        </div>
        <div
          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
          style={{ backgroundColor: category.color + '22', color: category.color }}
        >
          <span>{category.emoji}</span>
          <span>{category.label}</span>
        </div>
      </div>

      {/* Title & Description */}
      <h3 className="font-bold text-white text-base mb-1">{event.title}</h3>
      <p className="text-gray-500 text-sm mb-3 leading-relaxed">{event.description}</p>

      {/* Meta Info */}
      <div className="flex flex-col gap-1 mb-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin size={13} className="text-green-500 flex-shrink-0" />
          <span>{event.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock size={13} className="text-gray-600 flex-shrink-0" />
          <span>{formatDate(event.date, event.time)}</span>
        </div>
      </div>

      {/* Attendees */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex -space-x-2">
          {attendeeUsers.slice(0, 5).map(u => (
            <div
              key={u.id}
              title={u.name}
              className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: u.color, borderColor: '#141414' }}
            >
              {u.avatar}
            </div>
          ))}
        </div>
        <span className="text-xs text-gray-600">
          {event.attendees.length === 1
            ? '1 Person dabei'
            : `${event.attendees.length} Personen dabei`}
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {!isOwner && (
          <button
            onClick={() => onToggleAttendance(event.id)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: isAttending ? '#14532d' : '#22c55e',
              color: isAttending ? '#22c55e' : '#000',
            }}
          >
            {isAttending ? (
              <><Check size={14} /> Dabei</>
            ) : (
              <><Users size={14} /> Mitmachen</>
            )}
          </button>
        )}
        {isOwner && (
          <div
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium"
            style={{ background: '#1c1c1c', color: '#555' }}
          >
            <Check size={14} />
            Dein Event
          </div>
        )}
        {!isOwner && (
          <button
            onClick={() => onContactUser(event.creatorId)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
            style={{ background: '#1c1c1c', color: '#aaa', border: '1px solid #2a2a2a' }}
          >
            <MessageCircle size={14} />
          </button>
        )}
      </div>
    </div>
  )
}

export default function EventsFeed({ events, currentUser, users, onToggleAttendance, onContactUser }) {
  const [activeFilter, setActiveFilter] = useState('alle')

  const filteredEvents = events.filter(ev => {
    if (activeFilter === 'alle') return true
    if (activeFilter === 'meine') return ev.attendees.includes(currentUser.id)
    return ev.category === activeFilter
  })

  const sortedEvents = [...filteredEvents].sort(
    (a, b) => new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time)
  )

  return (
    <div className="pt-4">
      {/* Filter Bar */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1 px-4">
        {[{ id: 'alle', label: 'Alle', emoji: null }, { id: 'meine', label: 'Meine', emoji: '⭐' }, ...CATEGORIES].map(f => (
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

      {/* Events List */}
      <div className="flex flex-col gap-3 px-4 pb-4">
        {sortedEvents.length === 0 ? (
          <div className="text-center py-16 text-gray-600">
            <div className="text-4xl mb-3">📭</div>
            <p className="font-medium text-gray-500">Keine Events gefunden</p>
            <p className="text-sm mt-1 text-gray-600">Erstell doch selbst ein Event!</p>
          </div>
        ) : (
          sortedEvents.map(ev => (
            <EventCard
              key={ev.id}
              event={ev}
              currentUser={currentUser}
              users={users}
              onToggleAttendance={onToggleAttendance}
              onContactUser={onContactUser}
            />
          ))
        )}
      </div>
    </div>
  )
}
