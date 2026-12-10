import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const kenyaBounds = [
  [-4.7, 33.8],
  [5.1, 41.9]
]

const markerIcon = L.divIcon({
  className: 'community-location-marker',
  html: '<span style="display:block;width:18px;height:18px;border:3px solid white;border-radius:50%;background:#14532d;box-shadow:0 2px 8px rgba(0,0,0,.35)"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9]
})

function MapController({ position }) {
  const map = useMap()

  useEffect(() => {
    if (position) map.flyTo(position, Math.max(map.getZoom(), 14), { duration: 0.4 })
  }, [map, position])

  return null
}

function ClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6))
      })
    }
  })
  return null
}

export default function KenyaLocationMap({ latitude, longitude, onChange }) {
  const [locating, setLocating] = useState(false)
  const position = useMemo(
    () => latitude !== undefined && longitude !== undefined
      ? [latitude, longitude]
      : null,
    [latitude, longitude]
  )
  const earthUrl = position
    ? `https://earth.google.com/web/@${position[0]},${position[1]},1000a,2500d,35y,0h,45t,0r`
    : null
  const satelliteUrl = position
    ? `https://www.google.com/maps/@${position[0]},${position[1]},18z/data=!3m1!1e3`
    : null

  function locate() {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      result => {
        onChange({
          latitude: Number(result.coords.latitude.toFixed(6)),
          longitude: Number(result.coords.longitude.toFixed(6))
        })
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 py-3">
        <div><p className="text-sm font-bold text-gray-800">Precise Kenya location</p><p className="mt-1 text-xs text-gray-500">Click the map or drag the marker. Open the exact point in Google Earth for satellite and 3D viewing.</p></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={locate} disabled={locating} className="rounded-lg border border-green-200 px-3 py-2 text-xs font-bold text-[#1b6847] disabled:opacity-60">{locating ? 'Locating...' : 'Use my location'}</button>
          {earthUrl && <a href={earthUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-[#103d2b] px-3 py-2 text-xs font-bold text-white hover:bg-green-900">Open Google Earth 3D</a>}
          {satelliteUrl && <a href={satelliteUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Google Maps satellite</a>}
        </div>
      </div>
      <div className="h-72">
        <MapContainer
          center={[-0.023559, 37.906193]}
          zoom={6}
          minZoom={5}
          maxBounds={kenyaBounds}
          maxBoundsViscosity={0.8}
          scrollWheelZoom
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onSelect={onChange} />
          <MapController position={position} />
          {position && (
            <Marker
              position={position}
              icon={markerIcon}
              draggable
              eventHandlers={{
                dragend(event) {
                  const marker = event.target
                  const point = marker.getLatLng()
                  onChange({
                    latitude: Number(point.lat.toFixed(6)),
                    longitude: Number(point.lng.toFixed(6))
                  })
                }
              }}
            />
          )}
        </MapContainer>
      </div>
      <div className="flex flex-wrap gap-4 bg-gray-50 px-4 py-3 text-xs text-gray-600">
        <span>Latitude: <strong>{latitude ?? 'Not selected'}</strong></span>
        <span>Longitude: <strong>{longitude ?? 'Not selected'}</strong></span>
        {!position && <span className="text-gray-500">Select a point to enable Google Earth 3D and satellite links.</span>}
      </div>
    </div>
  )
}
