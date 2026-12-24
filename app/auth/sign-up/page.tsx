'use client'
import { FormEvent, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AuthShell from '@/components/auth-shell'

export default function SignUpPage() { const router=useRouter(); const [displayName,setDisplayName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [message,setMessage]=useState(''); const [loading,setLoading]=useState(false); async function submit(e:FormEvent){e.preventDefault();setLoading(true);setMessage('');const supabase=createClient();const {data,error}=await supabase.auth.signUp({email:email.trim().toLowerCase(),password,options:{data:{display_name:displayName.trim()},emailRedirectTo:process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL||`${window.location.origin}/auth/callback`}});setLoading(false);if(error){const text=error.message.toLowerCase();setMessage(text.includes('already')?'An account with this email may already exist. Try signing in or resend the confirmation email.':text.includes('password')?'Choose a stronger password (at least 6 characters).':text.includes('signup_limit_reached')||text.includes('limit')?'This private preview is limited to 10 accounts. Registration is currently closed.':text.includes('rate')?'Too many attempts. Please wait a little and try again.':'We could not create your account. Please check the email and try again.');return}if(data.session){router.replace('/');router.refresh();return}router.push(`/auth/sign-up-success?email=${encodeURIComponent(email.trim().toLowerCase())}`)} return (
    <AuthShell title="Create your account">
      <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
        <label className="field">Your name<input required maxLength={60} autoComplete="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="auth-input" /></label>
        <label className="field">Email<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input" /></label>
        <label className="field">Password<input required minLength={6} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="auth-input" placeholder="At least 6 characters" /></label>
        {message && <p role="alert" className="notice-error">{message}</p>}
        <button disabled={loading} className="primary-button">{loading ? 'Creating…' : 'Create account'}</button>
      </form>
      <p className="mt-10 text-sm text-muted-foreground">Already have an account? <Link href="/auth/login" className="text-primary">Sign in</Link></p>
    </AuthShell>
  )
}
