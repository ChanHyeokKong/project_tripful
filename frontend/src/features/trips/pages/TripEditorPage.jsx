import { useState } from 'react'
import { useTripData } from '../api/useTripData.js'
import { LoadState } from '../components/LoadState.jsx'
import { tripApi } from '../api/tripApi.js'
import { PlaceSearch } from '../components/TripMaps.jsx'

function seoulDate() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())
}

export function TripEditorPage({ tripId, navigate }) {
  const catalog = useTripData('/destinations')
  const existing = useTripData(tripId ? `/mine/${tripId}` : null)
  if (!catalog.data) return <LoadState state={catalog} />
  if (tripId && !existing.data) return <LoadState state={existing} />

  return <TripEditor trip={existing.data} destinations={catalog.data} navigate={navigate} />
}

function TripEditor({ trip, destinations, navigate }) {
  const [draft, setDraft] = useState(() => ({
    title: trip?.title ?? '',
    startDate: trip?.startDate ?? '',
    endDate: trip?.endDate ?? '',
    cityIds: trip?.cities.map(({ cityId }) => cityId) ?? [],
    stops: trip?.stops.map((stop, index) => ({ ...stop, key: index })) ?? [],
    routePublic: Boolean(trip?.routePublic),
    reflection: trip?.reflection ?? '',
    reflectionPublic: Boolean(trip?.reflectionPublic),
  }))
  const [countryCode, setCountryCode] = useState('')
  const [nextKey, setNextKey] = useState(draft.stops.length)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const cities = destinations.filter(({ cityId }) => draft.cityIds.includes(cityId))
  const countries = new Map(destinations.map((city) => [city.countryCode, city.country]))
  const availableCities = destinations.filter((city) =>
    city.countryCode === countryCode && !draft.cityIds.includes(city.cityId))
  const canReflect = Boolean(draft.startDate && draft.startDate <= seoulDate())
  const length = draft.startDate && draft.endDate
    ? (Date.parse(draft.endDate) - Date.parse(draft.startDate)) / 86400000 + 1 : 0

  function change(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function changeStop(index, field, value) {
    change('stops', draft.stops.map((stop, stopIndex) =>
      stopIndex === index
        ? { ...stop, ...(field === 'cityId' ? { googlePlaceId: null } : {}), [field]: value }
        : stop))
  }

  function changeStartDate(startDate) {
    setDraft((current) => ({
      ...current,
      startDate,
      endDate: startDate && current.endDate < startDate ? '' : current.endDate,
    }))
  }

  async function save(event) {
    event.preventDefault()
    setError('')
    if (!draft.cityIds.length || !Number.isInteger(length) || length < 1 ||
        draft.stops.some((stop) => !draft.cityIds.includes(stop.cityId) ||
          stop.dayNumber < 1 || stop.dayNumber > length) ||
        (!canReflect && draft.reflection.trim())) {
      setError('여행 기간, 방문 도시, 일차별 일정과 회고를 확인해 주세요.')
      return
    }

    setSaving(true)
    try {
      const saved = await tripApi(trip ? `/mine/${trip.tripId}` : '/mine', {
        method: trip ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...draft,
          stops: draft.stops.map(({ dayNumber, cityId, placeName, note, googlePlaceId }) =>
            ({ dayNumber, cityId, placeName, note, googlePlaceId })),
        }),
      })
      navigate(`/trips/${trip?.tripId ?? saved.tripId}`)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="trip-page">
      <a href="/trips">내 여행</a>
      <h1>{trip ? '여행 수정' : '여행 작성'}</h1>
      <form className="trip-form" onSubmit={save}>
        <fieldset className="trip-panel">
          <legend>기본 정보</legend>
          <label>여행 제목
            <input value={draft.title} onChange={(event) => change('title', event.target.value)} maxLength={120} required />
          </label>
          <div className="date-fields">
            <label>출발일
              <input type="date" min="1000-01-01" max="9999-12-31" value={draft.startDate}
                onChange={(event) => changeStartDate(event.target.value)} required />
            </label>
            <label>도착일
              <input type="date" min={draft.startDate || '1000-01-01'} max="9999-12-31" value={draft.endDate}
                onChange={(event) => change('endDate', event.target.value)} required />
            </label>
          </div>
          {draft.startDate && draft.endDate && length < 1 &&
            <p role="alert">도착일은 출발일과 같거나 이후여야 합니다.</p>}
          <h3>방문 도시</h3>
          <div className="date-fields">
            <label>나라
              <select value={countryCode} onChange={(event) => setCountryCode(event.target.value)}>
                <option value="">나라 선택</option>
                {[...countries].map(([code, country]) => <option key={code} value={code}>{country}</option>)}
              </select>
            </label>
            <label>도시 추가
              <select value="" disabled={!availableCities.length} onChange={(event) =>
                change('cityIds', [...draft.cityIds, Number(event.target.value)])}>
                <option value="" disabled>{!countryCode ? '나라를 먼저 선택하세요' :
                  availableCities.length ? '도시 선택' : '추가할 도시가 없습니다'}</option>
                {availableCities.map(({ cityId, city }) => <option key={cityId} value={cityId}>{city}</option>)}
              </select>
            </label>
          </div>
          {cities.length > 0 && (
            <ul className="city-options" aria-label="선택한 방문 도시">
              {cities.map(({ cityId, city, country }) => (
                <li key={cityId}>
                  <button className="logout-button" type="button" aria-label={`${city} 제거`}
                    onClick={() => change('cityIds', draft.cityIds.filter((id) => id !== cityId))}>
                    {country} · {city} ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>
        <fieldset className="trip-panel">
          <legend>일차별 루트</legend>
          <label className="trip-check">
            <input type="checkbox" checked={draft.routePublic} onChange={(event) => change('routePublic', event.target.checked)} />
            루트 공개
          </label>
          {draft.stops.map((stop, index) => (
            <div className="trip-stop" key={stop.key}>
              <div className="date-fields">
                <label>일차
                  <select required disabled={length < 1} value={stop.dayNumber <= length ? stop.dayNumber : ''}
                    onChange={(event) => changeStop(index, 'dayNumber', Number(event.target.value))}>
                    <option value="" disabled>일차 선택</option>
                    {Array.from({ length: Math.max(0, length) }, (_, index) => (
                      <option key={index + 1} value={index + 1}>{index + 1}일차</option>
                    ))}
                  </select>
                </label>
                <label>도시
                  <select required value={draft.cityIds.includes(stop.cityId) ? stop.cityId : ''}
                    onChange={(event) => changeStop(index, 'cityId', Number(event.target.value))}>
                    <option value="">도시 선택</option>
                    {cities.map(({ cityId, city }) => <option key={cityId} value={cityId}>{city}</option>)}
                  </select>
                </label>
              </div>
              <label>방문 장소
                <input required value={stop.placeName} maxLength={120} onChange={(event) => changeStop(index, 'placeName', event.target.value)} />
              </label>
              <PlaceSearch key={stop.cityId}
                countryCode={cities.find((city) => city.cityId === stop.cityId)?.countryCode}
                placeId={stop.googlePlaceId}
                onSelect={(placeId) => changeStop(index, 'googlePlaceId', placeId)} />
              <label>메모
                <textarea value={stop.note} maxLength={1000} onChange={(event) => changeStop(index, 'note', event.target.value)} />
              </label>
              <button type="button" className="logout-button"
                onClick={() => change('stops', draft.stops.filter(({ key }) => key !== stop.key))}>장소 제거</button>
            </div>
          ))}
          {!cities.length && <p>방문 도시를 먼저 선택해 주세요.</p>}
          {length < 1 && <p>여행 기간을 입력하면 일차를 선택할 수 있습니다.</p>}
          <button type="button" className="logout-button" disabled={!cities.length || length < 1} onClick={() => {
            const previousDay = draft.stops.at(-1)?.dayNumber ?? 1
            const dayNumber = previousDay <= length ? previousDay : 1
            change('stops', [...draft.stops, { key: nextKey, dayNumber, cityId: cities[0].cityId, placeName: '', note: '' }])
            setNextKey(nextKey + 1)
          }}>방문 장소 추가</button>
        </fieldset>
        <fieldset className="trip-panel">
          <legend>여행 전체 회고</legend>
          {!canReflect && <p>한국 시간 기준으로 여행 출발일부터 회고를 저장할 수 있습니다.</p>}
          <label>회고 내용
            <textarea rows={6} value={draft.reflection} maxLength={10000}
              disabled={!canReflect && !draft.reflection} onChange={(event) => change('reflection', event.target.value)} />
          </label>
          <label className="trip-check">
            <input type="checkbox" checked={draft.reflectionPublic} disabled={!canReflect || !draft.reflection.trim()}
              onChange={(event) => change('reflectionPublic', event.target.checked)} />
            회고 공개
          </label>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <button className="button trip-save" type="submit" disabled={saving}>{saving ? '저장 중…' : '저장'}</button>
      </form>
    </section>
  )
}
