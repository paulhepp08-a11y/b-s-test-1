import { useState, useEffect } from 'react'
import { USERS, INITIAL_EVENTS, INITIAL_MESSAGES, LOCATION_COORDS } from './data/mockData'
import BottomNav from './components/BottomNav'
import HomeScreen from './components/HomeScreen'
import EventsFeed from './components/EventsFeed'
import CreateEvent from './components/CreateEvent'
import Messages from './components/Messages'
import MapView from './components/MapView'
import AppLock from './components/AppLock'
import ProfileScreen from './components/ProfileScreen'

const STORAGE_KEY_EVENTS = 'leipzig_events'
const STORAGE_KEY_MESSAGES = 'leipzig_messages'

function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EVENTS)
    if (!raw) return INITIAL_EVENTS
    const stored = JSON.parse(raw)
    // Migrate: back-fill lat/lng for events that have a known location name
    return stored.map(ev => {
      if (ev.lat && ev.lng) return ev
      const coords = LOCATION_COORDS[ev.location]
      return coords ? { ...ev, lat: coords.lat, lng: coords.lng } : ev
    })
  } catch {
    return INITIAL_EVENTS
  }
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(USERS[0])
  const [activeTab, setActiveTab] = useState('home')
  const [showCreate, setShowCreate] = useState(false)
  const [prefilledLocation, setPrefilledLocation] = useState(null)
  const [events, setEvents] = useState(loadEvents)
  const [messages, setMessages] = useState(() => loadFromStorage(STORAGE_KEY_MESSAGES, INITIAL_MESSAGES))
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [showMessages, setShowMessages] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events))
  }, [events])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages))
  }, [messages])

  function handleCreateEvent(eventData) {
    const newEvent = {
      ...eventData,
      id: 'e' + Date.now(),
      creatorId: currentUser.id,
      attendees: [currentUser.id],
      createdAt: new Date().toISOString(),
    }
    setEvents(prev => [newEvent, ...prev])
    setShowCreate(false)
    setPrefilledLocation(null)
  }

  function handleToggleAttendance(eventId) {
    setEvents(prev =>
      prev.map(ev => {
        if (ev.id !== eventId) return ev
        const isAttending = ev.attendees.includes(currentUser.id)
        return {
          ...ev,
          attendees: isAttending
            ? ev.attendees.filter(id => id !== currentUser.id)
            : [...ev.attendees, currentUser.id],
        }
      })
    )
  }

  function handleSendMessage(receiverId, text) {
    const newMsg = {
      id: 'm' + Date.now(),
      senderId: currentUser.id,
      receiverId,
      text,
      timestamp: new Date().toISOString(),
      read: false,
    }
    setMessages(prev => [...prev, newMsg])
  }

  function handleMarkRead(conversationPartnerId) {
    setMessages(prev =>
      prev.map(msg => {
        if (msg.senderId === conversationPartnerId && msg.receiverId === currentUser.id) {
          return { ...msg, read: true }
        }
        return msg
      })
    )
  }

  function openCreateAtLocation(location) {
    setPrefilledLocation(location)
    setShowCreate(true)
  }

  const unreadCount = messages.filter(
    m => m.receiverId === currentUser.id && !m.read
  ).length

  // Create event overlay
  if (showCreate) {
    return (
      <div className="min-h-screen" style={{ background: '#0a0a0a' }}>
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          <CreateEvent
            onSubmit={handleCreateEvent}
            onCancel={() => { setShowCreate(false); setPrefilledLocation(null) }}
            existingEvents={events}
            prefilledLocation={prefilledLocation}
          />
        </div>
      </div>
    )
  }

  // Messages overlay
  if (showMessages) {
    return (
      <div className="min-h-screen" style={{ background: '#0a0a0a' }}>
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          <div className="flex items-center gap-3 px-4 pt-5 pb-3" style={{ borderBottom: '1px solid #1e1e1e' }}>
            <button onClick={() => setShowMessages(false)} className="text-gray-400 text-sm flex items-center gap-1">
              ← Zurück
            </button>
            <span className="text-white font-semibold">Nachrichten</span>
            {unreadCount > 0 && (
              <div className="w-5 h-5 rounded-full bg-green-500 text-black text-xs font-bold flex items-center justify-center">
                {unreadCount}
              </div>
            )}
          </div>
          <Messages
            currentUser={currentUser}
            users={USERS}
            messages={messages}
            onSendMessage={handleSendMessage}
            onMarkRead={handleMarkRead}
            initialConversation={selectedConversation}
            onConversationChange={setSelectedConversation}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0a' }}>
      {/* App header */}
      <div
        className="flex items-center justify-between px-4"
        style={{ background: '#0a0a0a', borderBottom: '1px solid #111', height: 48, position: 'relative', zIndex: 20 }}
      >
        <div className="text-lg font-black text-white tracking-tight">B@S</div>
        <button onClick={() => setShowMessages(true)} className="relative">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: '#141414' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-500 text-black text-xs font-bold flex items-center justify-center" style={{ fontSize: 9 }}>
              {unreadCount}
            </div>
          )}
        </button>
      </div>

      {/* Karte tab — rendered full-width, outside the max-width container */}
      {activeTab === 'karte' && (
        <MapView
          events={events}
          users={USERS}
          currentUser={currentUser}
          onCreateAtLocation={openCreateAtLocation}
        />
      )}

      {/* All other tabs — max-width constrained */}
      {activeTab !== 'karte' && (
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          {activeTab === 'home' && (
            <HomeScreen
              currentUser={currentUser}
              users={USERS}
              events={events}
              messages={messages}
              onTabChange={setActiveTab}
            />
          )}
          {activeTab === 'entdecken' && (
            <>
              <EventsFeed
                events={events}
                currentUser={currentUser}
                users={USERS}
                onToggleAttendance={handleToggleAttendance}
                onContactUser={(userId) => {
                  setSelectedConversation(userId)
                  setShowMessages(true)
                }}
              />
              <div className="px-4 pb-6">
                <button
                  onClick={() => setShowCreate(true)}
                  className="w-full py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#000' }}
                >
                  + Neues Event erstellen
                </button>
              </div>
            </>
          )}
          {activeTab === 'sperren' && <AppLock />}
          {activeTab === 'profil' && (
            <ProfileScreen
              currentUser={currentUser}
              onUserChange={setCurrentUser}
              events={events}
            />
          )}
        </div>
      )}

      {/* FAB */}
      {(activeTab === 'home' || activeTab === 'entdecken') && (
        <button
          onClick={() => setShowCreate(true)}
          className="fixed z-40 flex items-center justify-center text-black font-bold text-2xl shadow-lg"
          style={{
            bottom: 80, right: 20, width: 52, height: 52, borderRadius: '50%',
            background: 'linear-gradient(135deg, #22c55e, #16a34a)',
            boxShadow: '0 4px 20px rgba(34,197,94,0.4)',
          }}
        >
          +
        </button>
      )}

      <BottomNav active={activeTab} onChange={setActiveTab} />
    </div>
  )
}
