import { useState } from 'react'
import { Clock, ArrowLeft, MapPin } from 'lucide-react'
import { CATEGORIES } from '../data/mockData'
import MapPicker from './MapPicker'

export default function CreateEvent({ onSubmit, onCancel, existingEvents }) {
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    title: '',
    description: '',
    selectedLocation: null,
    category: 'sport',
    date: today,
    time: '15:00',
  })
  const [errors, setErrors] = useState({})

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  function validate() {
    const e = {}
    if (!form.title.trim()) e.title = 'Bitte gib einen Titel an.'
    if (!form.description.trim()) e.description = 'Bitte beschreibe das Event.'
    if (!form.selectedLocation?.lat) e.location = 'Bitte wähle einen Ort auf der Karte.'
    if (!form.date) e.date = 'Bitte wähle ein Datum.'
    if (!form.time) e.time = 'Bitte wähle eine Uhrzeit.'
    return e
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.selectedLocation.locationName || `${form.selectedLocation.lat.toFixed(4)}, ${form.selectedLocation.lng.toFixed(4)}`,
      lat: form.selectedLocation.lat,
      lng: form.selectedLocation.lng,
      category: form.category,
      date: form.date,
      time: form.time,
    })
  }

  const selectedCategory = CATEGORIES.find(c => c.id === form.category)

  const inputStyle = {
    background: '#1c1c1c',
    border: '1px solid #2a2a2a',
    color: '#fff',
    borderRadius: 12,
    padding: '10px 14px',
    fontSize: 14,
    outline: 'none',
    width: '100%',
  }

  const errorInputStyle = { ...inputStyle, border: '1px solid #ef4444' }
  const labelStyle = { color: '#aaa', fontSize: 13, fontWeight: 500, marginBottom: 6, display: 'block' }

  return (
    <div className="pb-24 pt-5 px-4" style={{ background: '#0a0a0a', minHeight: '100vh' }}>
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onCancel}
          className="p-2 rounded-xl transition-colors"
          style={{ background: '#1c1c1c' }}
        >
          <ArrowLeft size={18} style={{ color: '#aaa' }} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-white">Neues Event</h2>
          <p className="text-sm text-gray-600">Teile dein Event mit Leipzig!</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Title */}
        <div>
          <label style={labelStyle}>Titel *</label>
          <input
            type="text"
            value={form.title}
            onChange={e => set('title', e.target.value)}
            placeholder="z.B. Basketball spielen, Jam Session..."
            style={errors.title ? errorInputStyle : inputStyle}
          />
          {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>Beschreibung *</label>
          <textarea
            value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder="Was erwartet die Teilnehmer?"
            rows={3}
            style={{ ...( errors.description ? errorInputStyle : inputStyle), resize: 'none' }}
          />
          {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
        </div>

        {/* Category */}
        <div>
          <label style={labelStyle}>Kategorie</label>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => set('category', cat.id)}
                className="flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl text-xs font-medium transition-all"
                style={{
                  background: form.category === cat.id ? cat.color + '33' : '#1c1c1c',
                  border: `1px solid ${form.category === cat.id ? cat.color : '#2a2a2a'}`,
                  color: form.category === cat.id ? cat.color : '#666',
                }}
              >
                <span className="text-lg">{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Map Picker */}
        <div>
          <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={13} />
            Ort auf Karte wählen *
          </label>
          <MapPicker
            existingEvents={existingEvents}
            selectedLocation={form.selectedLocation}
            onChange={loc => {
              set('selectedLocation', loc)
              setErrors(prev => ({ ...prev, location: undefined }))
            }}
          />
          {errors.location && <p className="text-xs text-red-500 mt-1">{errors.location}</p>}
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={13} />
              Datum *
            </label>
            <input
              type="date"
              value={form.date}
              min={today}
              onChange={e => set('date', e.target.value)}
              style={errors.date ? errorInputStyle : inputStyle}
            />
            {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
          </div>
          <div>
            <label style={labelStyle}>Uhrzeit *</label>
            <input
              type="time"
              value={form.time}
              onChange={e => set('time', e.target.value)}
              style={errors.time ? errorInputStyle : inputStyle}
            />
            {errors.time && <p className="text-xs text-red-500 mt-1">{errors.time}</p>}
          </div>
        </div>

        {/* Preview */}
        {form.title && (
          <div
            className="rounded-xl p-4"
            style={{ background: selectedCategory?.color + '11', border: `1px solid ${selectedCategory?.color}44` }}
          >
            <div className="text-xs text-gray-600 mb-1 font-medium uppercase tracking-wide">Vorschau</div>
            <div className="font-bold text-white">{form.title}</div>
            {form.selectedLocation?.lat && (
              <div className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                <MapPin size={11} />
                {form.selectedLocation.locationName || `${form.selectedLocation.lat.toFixed(4)}, ${form.selectedLocation.lng.toFixed(4)}`}
              </div>
            )}
            <div className="flex items-center gap-2 mt-2">
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: selectedCategory?.color + '22', color: selectedCategory?.color }}
              >
                {selectedCategory?.emoji} {selectedCategory?.label}
              </span>
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 rounded-2xl text-sm font-medium transition-colors"
            style={{ background: '#1c1c1c', color: '#aaa', border: '1px solid #2a2a2a' }}
          >
            Abbrechen
          </button>
          <button
            type="submit"
            className="flex-1 py-3 rounded-2xl text-sm font-bold transition-colors"
            style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#000' }}
          >
            Veröffentlichen
          </button>
        </div>
      </form>
    </div>
  )
}
