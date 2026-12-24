'use client'

import { useEffect, useState } from 'react'
import { EmailPage } from '@/components/brand'

export default function ConfirmedPage() {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(/[#?&]error=/.test(window.location.href))
    window.history.replaceState(null, '', window.location.pathname) // the link carries a sign-in token
  }, [])

  return failed
    ? <EmailPage title="This link has expired"><p className="text-lg text-muted">Your email may already be confirmed. Open the Siraj app and try signing in.</p></EmailPage>
    : <EmailPage title="Your email is confirmed"><p className="text-lg text-muted">Open the Siraj app on your phone and sign in.</p></EmailPage>
}
