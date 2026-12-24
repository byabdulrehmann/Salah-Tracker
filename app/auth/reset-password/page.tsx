'use client'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { useEffect, useState, type FormEvent } from 'react'
import { EmailPage } from '@/components/brand'

// Reads the token from the emailed link once, and keeps it in memory only: nobody stays signed in on the website.
let client: SupabaseClient | undefined
const auth = () => (client ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!, { auth: { persistSession: false, autoRefreshToken: false } })).auth

export default function ResetPasswordPage() {
  const [state, setState] = useState<'checking' | 'ready' | 'saving' | 'done' | 'expired'>('checking')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    auth().getSession().then(({ data }) => setState(data.session ? 'ready' : 'expired'), () => setState('expired'))
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = String(new FormData(event.currentTarget).get('password'))
    if (password.length < 6) return setError('Use at least 6 characters.')
    setError('')
    setState('saving')
    const { error } = await auth().updateUser({ password })
    if (!error) return setState('done')
    setState('ready')
    setError(error.code === 'same_password' ? 'Choose a password you have not used before.' : error.code === 'weak_password' ? 'Choose a stronger password.' : 'Your password was not saved. Try again, or ask for a new link in the app.')
  }

  if (state === 'checking') return <EmailPage title="Choose a new password"><p role="status" className="text-lg text-muted">Checking your link…</p></EmailPage>
  if (state === 'expired') return <EmailPage title="This link has expired"><p className="text-lg text-muted">In the Siraj app, tap “Forgot your password?” to get a new one.</p></EmailPage>
  if (state === 'done') return <EmailPage title="Your password is changed"><p role="status" className="text-lg text-muted">Open the Siraj app and sign in with your new password.</p></EmailPage>

  return (
    <EmailPage title="Choose a new password">
      <form noValidate onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm">New password</label>
          <div className={`field-box ${error ? 'border-red' : ''}`}>
            <input id="password" name="password" type={shown ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 6 characters" aria-invalid={Boolean(error)} aria-describedby="password-error" />
            <button type="button" aria-label={shown ? 'Hide password' : 'Show password'} onClick={() => setShown(!shown)} className="min-h-12 rounded-[14px] px-4 text-sm font-semibold text-mint">{shown ? 'Hide' : 'Show'}</button>
          </div>
          <p id="password-error" role="alert" className="text-sm text-red empty:hidden">{error}</p>
        </div>
        <button disabled={state === 'saving'} className="primary-button">{state === 'saving' ? 'Saving…' : 'Save password'}</button>
      </form>
    </EmailPage>
  )
}
