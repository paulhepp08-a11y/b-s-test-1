import { MapPin, Calendar, PlusCircle, MessageCircle, ChevronDown } from 'lucide-react'
import { useState } from 'react'

export default function Navbar({ currentUser, users, activeTab, setActiveTab, onUserChange, unreadCount }) {
  const [showUserMenu, setShowUserMenu] = useState(false)

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
              <MapPin size={16} className="text-white" />
            </div>
            <div>
              <span className="font-bold text-gray-900 text-lg">Leipzig</span>
              <span className="font-light text-blue-600 text-lg">Events</span>
            </div>
          </div>

          {/* Nav Tabs */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('feed')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'feed'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Calendar size={16} />
              <span className="hidden sm:inline">Events</span>
            </button>

            <button
              onClick={() => setActiveTab('create')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'create'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <PlusCircle size={16} />
              <span className="hidden sm:inline">Erstellen</span>
            </button>

            <button
              onClick={() => setActiveTab('messages')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors relative ${
                activeTab === 'messages'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <MessageCircle size={16} />
              <span className="hidden sm:inline">Nachrichten</span>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* User Selector */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(v => !v)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                style={{ backgroundColor: currentUser.color }}
              >
                {currentUser.avatar}
              </div>
              <span className="text-sm font-medium text-gray-700 hidden sm:inline">{currentUser.name}</span>
              <ChevronDown size={14} className="text-gray-500" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-12 w-48 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50">
                <div className="px-3 py-2 text-xs text-gray-500 font-medium uppercase tracking-wide border-b border-gray-100">
                  Als wer bist du?
                </div>
                {users.map(user => (
                  <button
                    key={user.id}
                    onClick={() => {
                      onUserChange(user)
                      setShowUserMenu(false)
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 transition-colors ${
                      user.id === currentUser.id ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ backgroundColor: user.color }}
                    >
                      {user.avatar}
                    </div>
                    <span className="text-sm text-gray-700">{user.name}</span>
                    {user.id === currentUser.id && (
                      <span className="ml-auto text-blue-500 text-xs">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
