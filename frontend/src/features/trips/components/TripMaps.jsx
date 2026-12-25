import { useEffect, useEffectEvent, useRef, useState } from 'react'

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || 'GOOGLE_API_KEY'
const mapId = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID?.trim() || 'DEMO_MAP_ID'
const configured = apiKey !== 'GOOGLE_API_KEY'
let mapsPromise

function loadGoogleMaps() {
  if (mapsPromise) return mapsPromise

  mapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const url = new URL('https://maps.googleapis.com/maps/api/js')
    url.search = new URLSearchParams({
      key: apiKey, loading: 'async', callback: 'tripfulMapsReady', language: 'ko',
    })
    function fail() {
      delete window.tripfulMapsReady
      script.remove()
      reject(new Error('Google Maps를 불러오지 못했습니다.'))
    }
    window.tripfulMapsReady = () => {
      delete window.tripfulMapsReady
      resolve(window.google.maps)
    }
    script.onerror = fail
    script.async = true
    script.src = url
    document.head.append(script)
  }).catch((error) => {
    mapsPromise = undefined
    throw error
  })

  return mapsPromise
}

export function PlaceSearch({ countryCode, placeId, onSelect }) {
  const host = useRef(null)
  const [error, setError] = useState('')
  const selectPlace = useEffectEvent((id) => onSelect(id))

  useEffect(() => {
    if (!configured || !countryCode) return
    let active = true
    let input
    loadGoogleMaps()
      .then((maps) => maps.importLibrary('places'))
      .then(({ PlaceAutocompleteElement }) => {
        if (!active) return
        input = new PlaceAutocompleteElement({ includedRegionCodes: [countryCode.toLowerCase()] })
        input.placeholder = 'Google Maps에서 장소 검색'
        input.description = '검색 결과를 선택하면 일차별 지도에 표시됩니다.'
        input.addEventListener('gmp-select', ({ placePrediction }) => {
          selectPlace(placePrediction.placeId)
          setError('')
        })
        input.addEventListener('gmp-error', () => {
          setError('장소 검색에 실패했습니다. API 키와 Places API 설정을 확인해 주세요.')
        })
        host.current.append(input)
      })
      .catch(() => {
        if (active) setError('장소 검색을 불러오지 못했습니다.')
      })
    return () => {
      active = false
      input?.remove()
    }
  }, [countryCode])

  if (!configured || !countryCode) return null

  return (
    <div className="trip-place-search">
      <div className="trip-place-input" ref={host} />
      {placeId && (
        <button className="logout-button" type="button" onClick={() => onSelect(null)}>장소 연결 해제</button>
      )}
      {placeId && <span role="status">지도에 표시할 장소가 연결되었습니다.</span>}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}

export function DayMapToggle({ stops }) {
  const [open, setOpen] = useState(false)
  if (!stops.some((stop) => stop.googlePlaceId)) return null

  return (
    <>
      <button className="logout-button" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? '지도 닫기' : '지도 보기'}
      </button>
      {open && (configured ? <DayMap stops={stops} /> : (
        <p role="status">Google Maps API 키를 설정하면 지도를 볼 수 있습니다.</p>
      ))}
    </>
  )
}

function DayMap({ stops }) {
  const host = useRef(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    const markers = []
    async function showMap() {
      const maps = await loadGoogleMaps()
      const [{ Map }, { AdvancedMarkerElement, PinElement }, { Place }, { LatLngBounds }] = await Promise.all([
        maps.importLibrary('maps'), maps.importLibrary('marker'),
        maps.importLibrary('places'), maps.importLibrary('core'),
      ])
      if (!active) return
      const lookups = new globalThis.Map()
      const locations = await Promise.allSettled(stops.map((stop) => {
        if (!stop.googlePlaceId) return null
        if (!lookups.has(stop.googlePlaceId)) {
          const place = new Place({ id: stop.googlePlaceId })
          lookups.set(stop.googlePlaceId, place.fetchFields({ fields: ['location'] }).then(() => place.location))
        }
        return lookups.get(stop.googlePlaceId)
      }))
      if (!active) return

      const points = locations.flatMap((result, index) =>
        result.status === 'fulfilled' && result.value ? [{ location: result.value, index }] : [])
      if (!points.length) {
        setStatus('error')
        return
      }
      const map = new Map(host.current, { center: points[0].location, zoom: 15, mapId })
      const bounds = new LatLngBounds()
      for (const { location, index } of points) {
        const marker = new AdvancedMarkerElement({
          map, position: location, title: `${index + 1}. ${stops[index].placeName}`,
        })
        marker.append(new PinElement({ glyphText: String(index + 1) }))
        markers.push(marker)
        bounds.extend(location)
      }
      if (!bounds.getNorthEast().equals(bounds.getSouthWest())) map.fitBounds(bounds, 48)
      setStatus(points.length === stops.length ? 'ready' : 'partial')
    }
    showMap().catch(() => {
      if (active) setStatus('error')
    })
    return () => {
      active = false
      markers.forEach((marker) => { marker.map = null })
    }
  }, [stops])

  return (
    <div>
      {status === 'loading' && <p role="status">지도를 불러오는 중입니다.</p>}
      {status === 'error' && <p role="alert">지도에 표시할 장소를 불러오지 못했습니다.</p>}
      {status === 'partial' && <p role="status">위치를 확인한 장소만 방문 순서대로 표시합니다.</p>}
      <div ref={host} className="trip-map" aria-label="일차별 방문 장소 지도" hidden={status === 'error'} />
    </div>
  )
}
