import { useTripData } from '../api/useTripData.js'
import { LoadState } from '../components/LoadState.jsx'
import { DayMapToggle } from '../components/TripMaps.jsx'

export function TripDetailPage({ tripId, owner = false }) {
  const state = useTripData(`/${owner ? 'mine' : 'public'}/${tripId}`)
  if (!state.data) return <LoadState state={state} />
  const trip = state.data
  return (
    <article className="trip-page">
      <a href={owner ? '/trips' : '/'}>{owner ? '내 여행' : '여행지 목록'}</a>
      <div className="trip-heading">
        <h1>{trip.title}</h1>
        {owner && <a className="button" href={`/trips/${tripId}/edit`}>여행 수정</a>}
      </div>
      <p>{owner ? `${trip.startDate} ~ ${trip.endDate}` : trip.author} · {trip.cities.map(({ city }) => city).join(', ')}</p>
      {(owner || trip.routePublic) && (
        <section className="trip-panel">
          <h2>여행 루트</h2>
          {trip.stops?.length ? Object.entries(Object.groupBy(trip.stops, (stop) => stop.dayNumber))
            .map(([day, stops]) => (
              <section key={day}>
                <h3>{day}일차</h3>
                <ol>
                  {stops.map((stop, index) => (
                    <li key={index}>
                      {stop.city} · {stop.placeName}
                      {stop.note && <p className="trip-note">{stop.note}</p>}
                    </li>
                  ))}
                </ol>
                <DayMapToggle stops={stops} />
              </section>
            )) : <p>기록한 방문 장소가 없습니다.</p>}
        </section>
      )}
      {(owner || trip.reflectionPublic) && (
        <section className="trip-panel">
          <h2>여행 회고</h2>
          <p className="trip-note">{trip.reflection || '아직 작성한 회고가 없습니다.'}</p>
        </section>
      )}
    </article>
  )
}
