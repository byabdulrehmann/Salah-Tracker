/** The browser's location, rounded to about 1 km. Rejects if it is blocked or unavailable. */
export function locate() {
  return new Promise<{ lat: number; lng: number }>((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('No geolocation'))
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: +coords.latitude.toFixed(2), lng: +coords.longitude.toFixed(2) }),
      reject,
      { timeout: 15_000 },
    )
  })
}
