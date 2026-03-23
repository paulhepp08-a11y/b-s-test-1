import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { CATEGORIES } from '../data/mockData'
import { MapPin, Loader } from 'lucide-react'

// Fix Leaflet default icon with Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const LEIPZIG_CENTER = [51.3397, 12.3731]

async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=de`
    )
    const data = await res.json()
    if (data.address) {
      const { road, suburb, city_district, city, town, village } = data.address
      const parts = [road, suburb || city_district, city || town || village].filter(Boolean)
      return parts.slice(0, 2).join(', ')
    }
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`
  }
}

export default function MapPicker({ existingEvents = [], selectedLocation, onChange }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const onChangeRef = useRef(onChange)
  const [geocoding, setGeocoding] = useState(false)

  // Keep onChangeRef current without re-creating the map
  useEffect(() => { onChangeRef.current = onChange }, [onChange])

  useEffect(() => {
    if (mapRef.current) return

    function initMap() {
      if (mapRef.current) return
      // Leaflet reads clientHeight — ensure inner wrapper is used, not scrollable parent
      const el = containerRef.current
      const map = L.map(el).setView(LEIPZIG_CENTER, 13)
      mapRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)

    // Existing events as colored circle markers
    existingEvents
      .filter(ev => ev.lat && ev.lng)
      .forEach(ev => {
        const cat = CATEGORIES.find(c => c.id === ev.category)
        const circle = L.circleMarker([ev.lat, ev.lng], {
          radius: 10,
          color: '#fff',
          weight: 2,
          fillColor: cat?.color || '#6b7280',
          fillOpacity: 0.9,
        })
        circle.bindPopup(
          `<div style="min-width:140px">
            <strong>${cat?.emoji || ''} ${ev.title}</strong><br>
            <span style="color:#666;font-size:12px">${ev.location}</span><br>
            <span style="color:#888;font-size:11px">${ev.date} · ${ev.time} Uhr</span><br>
            <span style="color:#888;font-size:11px">${ev.attendees.length} dabei</span>
          </div>`
        )
        circle.addTo(map)
      })

    async function handleLatLng(lat, lng) {
      // Show pin immediately
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng])
      } else {
        const m = L.marker([lat, lng], { draggable: true }).addTo(map)
        m.on('dragend', async () => {
          const pos = m.getLatLng()
          setGeocoding(true)
          onChangeRef.current({ lat: pos.lat, lng: pos.lng, locationName: null })
          const locationName = await reverseGeocode(pos.lat, pos.lng)
          onChangeRef.current({ lat: pos.lat, lng: pos.lng, locationName })
          setGeocoding(false)
        })
        markerRef.current = m
      }
      setGeocoding(true)
      onChangeRef.current({ lat, lng, locationName: null })
      const locationName = await reverseGeocode(lat, lng)
      onChangeRef.current({ lat, lng, locationName })
      setGeocoding(false)
    }

    map.on('click', e => handleLatLng(e.latlng.lat, e.latlng.lng))

      map.whenReady(() => setTimeout(() => {
        map.invalidateSize({ animate: false })
        map.setView(LEIPZIG_CENTER, 13, { animate: false })
      }, 100))
    } // end initMap

    // Use IntersectionObserver so we init only when container is visible
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        io.disconnect()
        initMap()
      }
    }, { threshold: 0.1 })
    io.observe(containerRef.current)

    // Fallback: init after 300ms regardless
    const fallback = setTimeout(() => { io.disconnect(); initMap() }, 300)

    return () => {
      io.disconnect()
      clearTimeout(fallback)
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markerRef.current = null
      }
    }
  }, []) // intentionally empty — map is initialized once

  return (
    <div className="flex flex-col gap-2">
      {/* Outer wrapper clips the rounded corners; inner div is Leaflet's container */}
      <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm" style={{ height: '320px', position: 'relative' }}>
        <div
          ref={containerRef}
          style={{ position: 'absolute', inset: 0, height: '100%', width: '100%' }}
        />
      </div>
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
        selectedLocation?.lat
          ? 'bg-blue-50 border border-blue-200 text-blue-800'
          : 'bg-gray-50 border border-gray-100 text-gray-400'
      }`}>
        {geocoding ? (
          <>
            <svg className="animate-spin w-3.5 h-3.5 text-blue-500 flex-shrink-0" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            <span>Adresse wird ermittelt…</span>
          </>
        ) : selectedLocation?.lat ? (
          <>
            <svg className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            <span className="font-medium">
              {selectedLocation.locationName
                || `${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lng.toFixed(4)}`}
            </span>
          </>
        ) : (
          <>
            <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            <span>Klicke auf die Karte, um einen Ort zu wählen</span>
          </>
        )}
      </div>
    </div>
  )
}
