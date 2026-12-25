export function groupCities(destinations) {
  return Object.entries(Object.groupBy(destinations, (destination) => destination.country))
}
