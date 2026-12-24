'use client'

import { FormEvent, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import AuthShell from '@/components/auth-shell'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  useEffect(() => { if (new URLSearchParams(window.location.search).get('error') === 'link') setError('That link has expired or was already used. Please sign in, or ask for a new link.') }, [])
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setLoading(true)
    const { error } = await createClient().auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) { const text = error.message.toLowerCase(); setError(text.includes('confirm') ? 'Please confirm your email before signing in. Use the button below to send a new link.' : text.includes('rate') ? 'Too many attempts. Please wait a little and try again.' : 'Invalid email or password.'); return }
    router.replace('/'); router.refresh()
  }
  async function resend() {
    setResending(true)
    const { error } = await createClient().auth.resend({ type: 'signup', email: email.trim().toLowerCase(), options: { emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/auth/callback` } })
    setResending(false)
    setError(error ? 'We could not send a new link. Check the email address and try again.' : 'A new confirmation link has been sent. Check your inbox and spam folder.')
  }

  return (
    <AuthShell title="Sign in">
      <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
        <label className="field">Email<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input" /></label>
        <label className="field">Password<input required minLength={6} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="auth-input" /></label>
        {error && <p role="alert" className="notice-error">{error}</p>}
        <button disabled={loading} className="primary-button">{loading ? 'Signing in…' : 'Sign in'}</button>
        {error.includes('confirm') && <button type="button" disabled={resending || !email} onClick={resend} className="text-left text-sm text-primary underline underline-offset-4 disabled:opacity-50">{resending ? 'Sending…' : 'Send a new confirmation link'}</button>}
      </form>
      <p className="mt-5 text-sm"><Link href="/auth/forgot-password" className="text-primary">Forgot your password?</Link></p>
      <p className="mt-10 text-sm text-muted-foreground">New here? <Link href="/auth/sign-up" className="text-primary">Create an account</Link></p>
    </AuthShell>
  )
}
