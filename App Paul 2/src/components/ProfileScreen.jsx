import { useState } from 'react'
import { Settings, ChevronRight, LogOut } from 'lucide-react'
import { USERS } from '../data/mockData'

export default function ProfileScreen({ currentUser, onUserChange, events }) {
  const [showUserPicker, setShowUserPicker] = useState(false)

  const myEvents = events.filter(e => e.creatorId === currentUser.id)
  const joinedEvents = events.filter(e => e.attendees.includes(currentUser.id) && e.creatorId !== currentUser.id)

  return (
    <div className="pb-24 pt-5">
      {/* Profile header */}
      <div className="px-4 mb-6 flex items-center gap-4">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
          style={{ backgroundColor: currentUser.color }}
        >
          {currentUser.avatar}
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{currentUser.name}</h2>
          <div className="text-gray-500 text-sm">Leipzig</div>
          <div className="flex gap-4 mt-2">
            <div className="text-center">
              <div className="text-white font-bold text-sm">{myEvents.length}</div>
              <div className="text-gray-600 text-xs">Events</div>
            </div>
            <div className="text-center">
              <div className="text-white font-bold text-sm">{joinedEvents.length}</div>
              <div className="text-gray-600 text-xs">Dabei</div>
            </div>
            <div className="text-center">
              <div className="text-white font-bold text-sm">4</div>
              <div className="text-gray-600 text-xs">Freunde</div>
            </div>
          </div>
        </div>
      </div>

      {/* User switcher (demo) */}
      <div className="px-4 mb-4">
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: '#141414', border: '1px solid #1e1e1e' }}
        >
          <button
            className="w-full flex items-center justify-between px-4 py-3.5"
            onClick={() => setShowUserPicker(v => !v)}
          >
            <span className="text-white text-sm font-medium">Account wechseln</span>
            <ChevronRight size={16} className="text-gray-600" style={{ transform: showUserPicker ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>

          {showUserPicker && (
            <div style={{ borderTop: '1px solid #1e1e1e' }}>
              {USERS.filter(u => u.id !== currentUser.id).map(user => (
                <button
                  key={user.id}
                  onClick={() => { onUserChange(user); setShowUserPicker(false) }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#1c1c1c] transition-colors"
                  style={{ borderBottom: '1px solid #1a1a1a' }}
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: user.color }}
                  >
                    {user.avatar}
                  </div>
                  <span className="text-gray-300 text-sm">{user.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Settings items */}
      {[
        { label: 'Benachrichtigungen', icon: '🔔' },
        { label: 'Datenschutz', icon: '🔒' },
        { label: 'Standort-Einstellungen', icon: '📍' },
        { label: 'Über B@S', icon: 'ℹ️' },
      ].map(item => (
        <div key={item.label} className="px-4 mb-1">
          <button
            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl"
            style={{ background: '#141414', border: '1px solid #1e1e1e' }}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="flex-1 text-left text-white text-sm font-medium">{item.label}</span>
            <ChevronRight size={15} className="text-gray-600" />
          </button>
        </div>
      ))}

      {/* App info */}
      <div className="px-4 mt-6 text-center">
        <div className="text-2xl font-black text-white mb-1">B@S</div>
        <div className="text-gray-600 text-xs">Bildschirm & Straße · Leipzig</div>
        <div className="text-gray-700 text-xs mt-1">v1.0 Beta</div>
      </div>
    </div>
  )
}
