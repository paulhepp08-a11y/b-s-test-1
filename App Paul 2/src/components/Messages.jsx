import { useState, useEffect, useRef } from 'react'
import { Send, ArrowLeft, Search } from 'lucide-react'

function formatTime(iso) {
  const d = new Date(iso)
  const now = new Date()
  const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24))
  if (diffDays === 0) return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
  if (diffDays === 1) return 'Gestern'
  return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })
}

export default function Messages({
  currentUser,
  users,
  messages,
  onSendMessage,
  onMarkRead,
  initialConversation,
  onConversationChange,
}) {
  const [activeChat, setActiveChat] = useState(initialConversation || null)
  const [inputText, setInputText] = useState('')
  const [search, setSearch] = useState('')
  const bottomRef = useRef(null)
  const onMarkReadRef = useRef(onMarkRead)
  useEffect(() => { onMarkReadRef.current = onMarkRead }, [onMarkRead])

  useEffect(() => {
    if (initialConversation) setActiveChat(initialConversation)
  }, [initialConversation])

  useEffect(() => {
    if (activeChat) onMarkReadRef.current(activeChat)
  }, [activeChat])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function getConversationMessages(partnerId) {
    return messages
      .filter(
        m =>
          (m.senderId === currentUser.id && m.receiverId === partnerId) ||
          (m.senderId === partnerId && m.receiverId === currentUser.id)
      )
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
  }

  function getLastMessage(partnerId) {
    const conv = getConversationMessages(partnerId)
    return conv[conv.length - 1]
  }

  function getUnreadCount(partnerId) {
    return messages.filter(
      m => m.senderId === partnerId && m.receiverId === currentUser.id && !m.read
    ).length
  }

  const otherUsers = users.filter(u => u.id !== currentUser.id)

  const conversations = otherUsers
    .map(user => ({
      user,
      lastMessage: getLastMessage(user.id),
      unread: getUnreadCount(user.id),
    }))
    .filter(c => search === '' || c.user.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (!a.lastMessage && !b.lastMessage) return 0
      if (!a.lastMessage) return 1
      if (!b.lastMessage) return -1
      return new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp)
    })

  const activeChatUser = users.find(u => u.id === activeChat)
  const activeChatMessages = activeChat ? getConversationMessages(activeChat) : []

  function handleSend(e) {
    e.preventDefault()
    if (!inputText.trim() || !activeChat) return
    onSendMessage(activeChat, inputText.trim())
    setInputText('')
  }

  function openChat(userId) {
    setActiveChat(userId)
    onConversationChange(userId)
  }

  function closeChat() {
    setActiveChat(null)
    onConversationChange(null)
  }

  // Chat view
  if (activeChat && activeChatUser) {
    return (
      <div className="flex flex-col" style={{ height: 'calc(100vh - 100px)', background: '#0a0a0a' }}>
        {/* Chat Header */}
        <div
          className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
          style={{ borderBottom: '1px solid #1e1e1e', background: '#0a0a0a' }}
        >
          <button
            onClick={closeChat}
            className="p-1.5 rounded-lg transition-colors"
            style={{ background: '#1c1c1c' }}
          >
            <ArrowLeft size={16} style={{ color: '#aaa' }} />
          </button>
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style={{ backgroundColor: activeChatUser.color }}
          >
            {activeChatUser.avatar}
          </div>
          <div>
            <div className="font-semibold text-white text-sm">{activeChatUser.name}</div>
            <div className="text-xs text-green-500">Leipzig</div>
          </div>
        </div>

        {/* Messages */}
        <div
          className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3"
          style={{ background: '#0a0a0a' }}
        >
          {activeChatMessages.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-600 text-sm text-center pt-20">
              <div>
                <div className="text-3xl mb-2">💬</div>
                <p>Schreib {activeChatUser.name} als Erstes!</p>
              </div>
            </div>
          ) : (
            activeChatMessages.map(msg => {
              const isOwn = msg.senderId === currentUser.id
              return (
                <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                  {!isOwn && (
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mr-2 self-end"
                      style={{ backgroundColor: activeChatUser.color }}
                    >
                      {activeChatUser.avatar}
                    </div>
                  )}
                  <div className={`max-w-xs flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                    <div
                      className="px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
                      style={isOwn
                        ? { background: '#22c55e', color: '#000', borderBottomRightRadius: 4 }
                        : { background: '#1c1c1c', color: '#e0e0e0', borderBottomLeftRadius: 4, border: '1px solid #2a2a2a' }
                      }
                    >
                      {msg.text}
                    </div>
                    <span className="text-xs text-gray-700 mt-1 px-1">
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                </div>
              )
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
          style={{ borderTop: '1px solid #1e1e1e', background: '#0f0f0f' }}
        >
          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder={`Nachricht...`}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: '#1c1c1c', border: '1px solid #2a2a2a', color: '#fff' }}
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors"
            style={{
              background: inputText.trim() ? '#22c55e' : '#1c1c1c',
              color: inputText.trim() ? '#000' : '#555',
            }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    )
  }

  // Conversations list
  return (
    <div style={{ background: '#0a0a0a', minHeight: 'calc(100vh - 100px)' }}>
      {/* Search */}
      <div className="px-4 pt-4 pb-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#555' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Suchen..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: '#1c1c1c', border: '1px solid #2a2a2a', color: '#fff' }}
          />
        </div>
      </div>

      <div className="flex flex-col">
        {conversations.map(({ user, lastMessage, unread }) => (
          <button
            key={user.id}
            onClick={() => openChat(user.id)}
            className="w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors"
            style={{ borderBottom: '1px solid #111' }}
          >
            <div className="relative flex-shrink-0">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-white text-sm font-bold"
                style={{ backgroundColor: user.color }}
              >
                {user.avatar}
              </div>
              {unread > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold"
                  style={{ background: '#22c55e', color: '#000' }}
                >
                  {unread}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className={`text-sm ${unread > 0 ? 'font-bold text-white' : 'font-medium text-gray-300'}`}>
                  {user.name}
                </span>
                {lastMessage && (
                  <span className="text-xs text-gray-600 flex-shrink-0">
                    {formatTime(lastMessage.timestamp)}
                  </span>
                )}
              </div>
              {lastMessage ? (
                <p className={`text-xs truncate mt-0.5 ${unread > 0 ? 'text-gray-400 font-medium' : 'text-gray-600'}`}>
                  {lastMessage.senderId === currentUser.id ? 'Du: ' : ''}{lastMessage.text}
                </p>
              ) : (
                <p className="text-xs text-gray-700 mt-0.5 italic">Noch keine Nachrichten</p>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
