import { useTripData } from '../api/useTripData.js'
import { LoadState } from '../components/LoadState.jsx'

const groups = [
  ['ONGOING', '진행 중'],
  ['UPCOMING', '앞으로의 여행'],
  ['PAST', '지난 여행'],
]

export function MyTripsPage() {
  const state = useTripData('/mine')
  return (
    <section className="trip-page">
      <div className="trip-heading">
        <h1>내 여행</h1>
        <a className="button" href="/trips/new">여행 작성</a>
      </div>
      {!state.data ? <LoadState state={state} /> : groups.map(([status, label]) => {
        const trips = state.data.filter((trip) => trip.status === status)
        return (
          <section className="trip-panel" key={status}>
            <h2>{label}</h2>
            {trips.length ? (
              <ul className="trip-list">
                {trips.map((trip) => (
                  <li key={trip.tripId}>
                    <a href={`/trips/${trip.tripId}`}>{trip.title}</a>
                    <span>{trip.startDate} ~ {trip.endDate}</span>
                  </li>
                ))}
              </ul>
            ) : <p>등록된 여행이 없습니다.</p>}
          </section>
        )
      })}
    </section>
  )
}
