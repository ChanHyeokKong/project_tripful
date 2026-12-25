import { useTripData } from '../api/useTripData.js'
import { LoadState } from '../components/LoadState.jsx'
import { groupCities } from '../cities.js'

export function DestinationsPage() {
  const state = useTripData('/destinations')
  return (
    <section className="trip-page">
      <h1>여행지 둘러보기</h1>
      {state.data ? (
        <div className="destination-grid">
          {groupCities(state.data).map(([country, cities]) => (
            <section className="trip-panel" key={country}>
              <h2>{country}</h2>
              <ul className="destination-links">
                {cities.map(({ cityId, city }) => (
                  <li key={cityId}><a href={`/cities/${cityId}`}>{city}</a></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : <LoadState state={state} />}
    </section>
  )
}
