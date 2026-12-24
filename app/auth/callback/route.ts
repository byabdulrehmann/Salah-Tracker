import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const { error } = code ? await (await createClient()).auth.exchangeCodeForSession(code) : { error: true }
  if (error) return NextResponse.redirect(new URL('/auth/login?error=link', request.url))
  return NextResponse.redirect(new URL(searchParams.get('next') === 'password' ? '/auth/update-password' : '/', request.url))
}
