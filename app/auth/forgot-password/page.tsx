'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    const email = String(new FormData(event.currentTarget).get('email')).trim().toLowerCase()
    const { error } = await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=password` })
    setLoading(false)
    setMessage(error ? 'We could not send the link. Please wait a little and try again.' : 'If that email has an account, a reset link is on its way. Open it in this browser.')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-8 text-foreground">
      <section className="glass-panel w-full max-w-lg p-7 sm:p-12">
        <h1 className="font-serif text-4xl">Reset your password</h1>
        <p className="mt-3 text-sm text-muted-foreground">We will email you a link to choose a new one.</p>
        <form onSubmit={submit} className="mt-9 flex flex-col gap-5">
          <label className="field">Email<input name="email" required type="email" autoComplete="email" className="auth-input" /></label>
          <p role="status" className="text-sm text-primary empty:hidden">{message}</p>
          <button disabled={loading} className="primary-button">{loading ? 'Sending…' : 'Send reset link'}</button>
        </form>
        <p className="mt-8 text-center text-sm"><Link href="/auth/login" className="text-primary">Return to sign in</Link></p>
      </section>
    </main>
  )
}
