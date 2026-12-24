import Link from 'next/link'

export default function SignedOutPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-5 text-center text-foreground">
      <h1 className="font-serif text-4xl text-primary">Peace be upon you</h1>
      <p lang="ar" dir="rtl" className="mt-3 text-4xl text-primary">السَّلَامُ عَلَيْكُمْ</p>
      <p className="mt-6 text-muted-foreground">You have successfully signed out.</p>
      <Link href="/auth/login" className="mt-8 text-primary underline-offset-4 hover:underline">Go to Sign in page</Link>
    </main>
  )
}
