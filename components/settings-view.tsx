import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { SupabaseClient } from '@supabase/supabase-js'
import { METHODS, validCoords, type Prefs } from '@/lib/salah'

type Props = { db: SupabaseClient; email: string; name: string; onName: (name: string) => void; prefs: Prefs; onPrefs: (prefs: Prefs) => void }

export default function SettingsView({ db, email, name, onName, prefs, onPrefs }: Props) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [accountMessage, setAccountMessage] = useState('')
  const [confirming, setConfirming] = useState(false)

  function locate() {
    if (!navigator.geolocation) return setMessage('This browser cannot find your location. Enter it below.')
    setMessage('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { onPrefs({ ...prefs, lat: +coords.latitude.toFixed(2), lng: +coords.longitude.toFixed(2) }); setMessage('Location saved.') },
      () => setMessage('Your location is not available. Allow it in the browser, or enter it below.'),
    )
  }

  function saveCoords(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const lat = parseFloat(String(form.get('lat')))
    const lng = parseFloat(String(form.get('lng')))
    if (!validCoords(lat, lng)) return setMessage('Latitude runs from -90 to 90, longitude from -180 to 180.')
    onPrefs({ ...prefs, lat, lng })
    setMessage('Location saved.')
  }

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = String(new FormData(event.currentTarget).get('name')).trim()
    const { error } = await db.auth.updateUser({ data: { display_name: next } })
    if (!error) onName(next)
    setAccountMessage(error ? 'Your name was not saved. Try again.' : 'Name saved.')
  }

  async function signOut() {
    const { error } = await db.auth.signOut({ scope: 'local' })
    if (error) return setAccountMessage('Could not sign out. Try again.')
    router.replace('/auth/signed-out')
  }

  async function deleteAccount() {
    const { error } = await db.rpc('delete_my_account')
    if (error) return setAccountMessage('Your account was not deleted. Try again.')
    await signOut()
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className="glass-panel flex flex-col gap-5">
        <h2 className="font-serif text-2xl">Prayer times</h2>
        <div>
          <button onClick={locate} className="primary-button">Use my location</button>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">Your location stays in this browser. Times are calculated here and are never sent anywhere.</p>
        </div>
        <form key={`${prefs.lat},${prefs.lng}`} onSubmit={saveCoords} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
          <label className="field">Latitude<input name="lat" required type="number" step="any" min={-90} max={90} defaultValue={prefs.lat ?? ''} className="auth-input" /></label>
          <label className="field">Longitude<input name="lng" required type="number" step="any" min={-180} max={180} defaultValue={prefs.lng ?? ''} className="auth-input" /></label>
          <button className="quiet-button">Save</button>
        </form>
        <p role="status" className="min-h-5 text-sm text-primary">{message}</p>
        <label className="field">Calculation method
          <select value={prefs.method} onChange={(e) => onPrefs({ ...prefs, method: e.target.value as Prefs['method'] })} className="auth-input">
            {Object.entries(METHODS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="field">Asr time
          <select value={prefs.madhab} onChange={(e) => onPrefs({ ...prefs, madhab: e.target.value as Prefs['madhab'] })} className="auth-input">
            <option value="shafi">Standard (Shafi, Maliki, Hanbali)</option>
            <option value="hanafi">Hanafi (later)</option>
          </select>
        </label>
        <p className="text-xs leading-5 text-muted-foreground">Prayer reminders are in the mobile app.</p>
      </section>

      <section className="glass-panel flex flex-col gap-5">
        <h2 className="font-serif text-2xl">Account</h2>
        <p className="text-sm text-muted-foreground">Signed in as {email}</p>
        <form onSubmit={saveName} className="grid grid-cols-[1fr_auto] items-end gap-3">
          <label className="field">Name<input name="name" required maxLength={60} defaultValue={name} className="auth-input" /></label>
          <button className="quiet-button">Save</button>
        </form>
        <p role="status" className="min-h-5 text-sm text-primary">{accountMessage}</p>
        <button onClick={signOut} className="quiet-button self-start">Sign out</button>
        <div className="border-t border-white/8 pt-5">
          {confirming
            ? <div className="notice-error"><p>This permanently deletes your account and every prayer you have logged. It cannot be undone.</p><div className="mt-4 flex gap-3"><button onClick={deleteAccount} className="quiet-button !border-red-300/40 !text-red-200">Delete everything</button><button onClick={() => setConfirming(false)} className="quiet-button">Keep my account</button></div></div>
            : <button onClick={() => setConfirming(true)} className="text-sm text-red-300">Delete account</button>}
        </div>
      </section>
    </div>
  )
}
