import { useTripData } from '../api/useTripData.js'
import { LoadState } from '../components/LoadState.jsx'

export function CityPage({ cityId }) {
  const destinations = useTripData('/destinations')
  const trips = useTripData(`/cities/${cityId}/public`)
  const city = destinations.data?.find((destination) => destination.cityId === Number(cityId))
  if (!destinations.data) return <LoadState state={destinations} />
  if (!city) return <p>도시를 찾을 수 없습니다. <a href="/">여행지 목록</a></p>

  return (
    <section className="trip-page">
      <a href="/">여행지 목록</a>
      <h1>{city.country} · {city.city}</h1>
      {!trips.data ? <LoadState state={trips} /> : trips.data.length ? (
        <ul className="trip-list">
          {trips.data.map((trip) => (
            <li key={trip.tripId}>
              <a href={`/explore/trips/${trip.tripId}`}>{trip.title}</a>
              <span>{trip.author} · {[trip.routePublic && '루트', trip.reflectionPublic && '회고'].filter(Boolean).join(' · ')}</span>
            </li>
          ))}
        </ul>
      ) : <p>아직 공개된 여행이 없습니다.</p>}
    </section>
  )
}
