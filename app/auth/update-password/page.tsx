'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function UpdatePasswordPage() {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    const { error } = await createClient().auth.updateUser({ password: String(new FormData(event.currentTarget).get('password')) })
    setLoading(false)
    if (!error) return router.replace('/')
    setMessage(error.code === 'same_password' ? 'Choose a password you have not used before.' : error.code === 'weak_password' ? 'Choose a stronger password.' : 'This link has expired. Request a new one from the sign in page.')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-8 text-foreground">
      <section className="glass-panel w-full max-w-lg p-7 sm:p-12">
        <h1 className="font-serif text-4xl">Choose a new password</h1>
        <form onSubmit={submit} className="mt-9 flex flex-col gap-5">
          <label className="field">New password<input name="password" required minLength={6} type="password" autoComplete="new-password" className="auth-input" /></label>
          {message && <p role="alert" className="notice-error">{message}</p>}
          <button disabled={loading} className="primary-button">{loading ? 'Saving…' : 'Save password'}</button>
        </form>
      </section>
    </main>
  )
}
