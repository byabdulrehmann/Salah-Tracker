import * as Location from 'expo-location'
import { useState } from 'react'
import { StyleSheet, Switch, View } from 'react-native'
import { METHODS, validCoords, type Prefs } from '../../lib/salah'
import { db } from './db'
import { allowReminders } from './reminders'
import { Button, Card, colors, Field, Muted, Option, Text, Title } from './ui'

type Props = { email: string; name: string; prefs: Prefs; onPrefs: (prefs: Prefs) => void }

export default function Settings({ email, name, prefs, onPrefs }: Props) {
  const located = prefs.lat !== null && prefs.lng !== null
  const [lat, setLat] = useState(String(prefs.lat ?? ''))
  const [lng, setLng] = useState(String(prefs.lng ?? ''))
  const [newName, setNewName] = useState(name)
  const [message, setMessage] = useState('')
  const [accountMessage, setAccountMessage] = useState('')
  const [confirming, setConfirming] = useState(false)

  function saveCoords(nextLat: number, nextLng: number) {
    if (!validCoords(nextLat, nextLng) || Number.isNaN(nextLat + nextLng)) return setMessage('Latitude runs from -90 to 90, longitude from -180 to 180.')
    setLat(String(nextLat))
    setLng(String(nextLng))
    onPrefs({ ...prefs, lat: nextLat, lng: nextLng })
    setMessage('Location saved.')
  }

  async function locate() {
    setMessage('Finding your location…')
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync()
      if (!granted) return setMessage('Location is turned off for Siraj. Allow it in your phone settings, or enter it below.')
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })
      saveCoords(+coords.latitude.toFixed(2), +coords.longitude.toFixed(2))
    } catch {
      setMessage('Your location is not available right now. Enter it below.')
    }
  }

  async function toggleReminders(on: boolean) {
    if (on && !(await allowReminders())) return setMessage('Notifications are turned off for Siraj. Allow them in your phone settings.')
    setMessage('')
    onPrefs({ ...prefs, reminders: on })
  }

  async function saveName() {
    if (!newName.trim()) return setAccountMessage('Enter a name.')
    const { error } = await db.auth.updateUser({ data: { display_name: newName.trim() } })
    setAccountMessage(error ? 'Your name was not saved. Try again.' : 'Name saved.')
  }

  async function signOut() {
    onPrefs({ ...prefs, reminders: false }) // no reminders for someone who has left
    const { error } = await db.auth.signOut({ scope: 'local' })
    if (error) setAccountMessage('Could not sign out. Try again.')
  }

  async function deleteAccount() {
    const { error } = await db.rpc('delete_my_account')
    if (error) return setAccountMessage('Your account was not deleted. Try again.')
    await signOut()
  }

  return (
    <>
      <Card>
        <View style={styles.between}>
          <View style={styles.fill}><Title>Prayer reminders</Title><Muted>{located ? 'A notification at each prayer time.' : 'Set your location first.'}</Muted></View>
          <Switch accessibilityLabel="Prayer reminders" disabled={!located} value={prefs.reminders} onValueChange={toggleReminders} trackColor={{ true: colors.mint, false: colors.cell }} thumbColor="#fff" />
        </View>
      </Card>

      <Card>
        <Title>Location</Title>
        <Muted>Used only on this phone, to calculate your prayer times.</Muted>
        <Button label="Use my location" onPress={locate} />
        <View style={styles.between}>
          <View style={styles.fill}><Field label="Latitude" value={lat} onChangeText={setLat} keyboardType="numbers-and-punctuation" /></View>
          <View style={styles.fill}><Field label="Longitude" value={lng} onChangeText={setLng} keyboardType="numbers-and-punctuation" /></View>
        </View>
        <Button plain label="Save location" onPress={() => saveCoords(parseFloat(lat), parseFloat(lng))} />
        {message ? <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text> : null}
      </Card>

      <Card>
        <Title>Asr time</Title>
        <Option label="Standard (Shafi, Maliki, Hanbali)" selected={prefs.madhab === 'shafi'} onPress={() => onPrefs({ ...prefs, madhab: 'shafi' })} />
        <Option label="Hanafi (later)" selected={prefs.madhab === 'hanafi'} onPress={() => onPrefs({ ...prefs, madhab: 'hanafi' })} />
      </Card>

      <Card>
        <Title>Calculation method</Title>
        {(Object.keys(METHODS) as Prefs['method'][]).map((method) => <Option key={method} label={METHODS[method]} selected={prefs.method === method} onPress={() => onPrefs({ ...prefs, method })} />)}
      </Card>

      <Card>
        <Title>Account</Title>
        <Muted>Signed in as {email}</Muted>
        <Field label="Name" value={newName} onChangeText={setNewName} maxLength={60} />
        <Button plain label="Save name" onPress={saveName} />
        <Button plain label="Sign out" onPress={signOut} />
        {accountMessage ? <Text accessibilityLiveRegion="polite" style={styles.message}>{accountMessage}</Text> : null}
        {confirming ? (
          <View style={styles.confirm}>
            <Text style={styles.danger}>This permanently deletes your account and every prayer you have logged. It cannot be undone.</Text>
            <Button plain label="Delete everything" onPress={deleteAccount} />
            <Button label="Keep my account" onPress={() => setConfirming(false)} />
          </View>
        ) : <Text accessibilityRole="button" onPress={() => setConfirming(true)} style={[styles.danger, styles.delete]}>Delete account</Text>}
      </Card>
    </>
  )
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  fill: { flex: 1 },
  message: { color: colors.mint, lineHeight: 21 },
  confirm: { gap: 12, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16 },
  danger: { color: colors.red, lineHeight: 21 },
  delete: { paddingVertical: 12 },
})
