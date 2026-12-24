import * as Location from 'expo-location'

/** The phone's location, rounded to about 1 km. Throws if it is blocked or unavailable. */
export async function locate() {
  const { granted } = await Location.requestForegroundPermissionsAsync()
  if (!granted) throw new Error('Location permission denied')
  const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })
  return { lat: +coords.latitude.toFixed(2), lng: +coords.longitude.toFixed(2) }
}
