/** Places a person can pick for sunrise and sunset: our own short list, so nothing is looked up and no address is typed. */
export type Place = { id: string; name: string; lat: number; lon: number };
export const PLACES: readonly Place[] = [
  { id: "rome", name: "Rome", lat: 41.9, lon: 12.5 }, { id: "milan", name: "Milan", lat: 45.46, lon: 9.19 }, { id: "london", name: "London", lat: 51.51, lon: -0.13 },
  { id: "paris", name: "Paris", lat: 48.86, lon: 2.35 }, { id: "berlin", name: "Berlin", lat: 52.52, lon: 13.4 }, { id: "madrid", name: "Madrid", lat: 40.42, lon: -3.7 },
  { id: "amsterdam", name: "Amsterdam", lat: 52.37, lon: 4.9 }, { id: "stockholm", name: "Stockholm", lat: 59.33, lon: 18.07 }, { id: "athens", name: "Athens", lat: 37.98, lon: 23.73 },
  { id: "istanbul", name: "Istanbul", lat: 41.01, lon: 28.98 }, { id: "cairo", name: "Cairo", lat: 30.04, lon: 31.24 }, { id: "lagos", name: "Lagos", lat: 6.52, lon: 3.38 },
  { id: "nairobi", name: "Nairobi", lat: -1.29, lon: 36.82 }, { id: "johannesburg", name: "Johannesburg", lat: -26.2, lon: 28.05 }, { id: "dubai", name: "Dubai", lat: 25.2, lon: 55.27 },
  { id: "mumbai", name: "Mumbai", lat: 19.08, lon: 72.88 }, { id: "delhi", name: "Delhi", lat: 28.61, lon: 77.21 }, { id: "bangkok", name: "Bangkok", lat: 13.76, lon: 100.5 },
  { id: "singapore", name: "Singapore", lat: 1.35, lon: 103.82 }, { id: "shanghai", name: "Shanghai", lat: 31.23, lon: 121.47 }, { id: "seoul", name: "Seoul", lat: 37.57, lon: 126.98 },
  { id: "tokyo", name: "Tokyo", lat: 35.68, lon: 139.69 }, { id: "sydney", name: "Sydney", lat: -33.87, lon: 151.21 }, { id: "auckland", name: "Auckland", lat: -36.85, lon: 174.76 },
  { id: "honolulu", name: "Honolulu", lat: 21.31, lon: -157.86 }, { id: "los-angeles", name: "Los Angeles", lat: 34.05, lon: -118.24 }, { id: "denver", name: "Denver", lat: 39.74, lon: -104.99 },
  { id: "chicago", name: "Chicago", lat: 41.88, lon: -87.63 }, { id: "new-york", name: "New York", lat: 40.71, lon: -74.01 }, { id: "toronto", name: "Toronto", lat: 43.65, lon: -79.38 },
  { id: "mexico-city", name: "Mexico City", lat: 19.43, lon: -99.13 }, { id: "sao-paulo", name: "Sao Paulo", lat: -23.55, lon: -46.63 }, { id: "buenos-aires", name: "Buenos Aires", lat: -34.6, lon: -58.38 },
];
export const placeById = (id: string | undefined) => PLACES.find((p) => p.id === id) ?? null;
