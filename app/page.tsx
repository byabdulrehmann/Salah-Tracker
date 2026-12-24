import { Analytics } from '@vercel/analytics/next'
import Image from 'next/image'
import { Brand } from '@/components/brand'

const MORE = [
  ['Prayer times where you are', 'Worked out on your phone from your location. Choose your mosque’s calculation method and Asr time.'],
  ['A reminder at each prayer', 'Turn on one switch and your phone tells you when it is time.'],
  ['Tahajjud too', 'Mark the nights you prayed, and see them beside your daily prayers.'],
  ['Your streak', 'See how many days in a row you have prayed all five.'],
]

export default function HomePage() {
  return (
    <>
      <div className="border-b border-cell bg-deep">
        <header className="wrap flex h-20 items-center justify-between">
          <Brand />
          <nav aria-label="Main" className="flex gap-6 text-muted">
            <a href="#features" className="py-3 transition-colors hover:text-text">Features</a>
            <a href="#privacy" className="py-3 transition-colors hover:text-text">Privacy</a>
          </nav>
        </header>
        <section className="wrap grid items-center gap-12 overflow-hidden pt-10 md:h-[640px] md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:pt-0">
          <div>
            <h1 className="text-5xl leading-[1.08] sm:text-6xl lg:text-7xl">Keep up with your five daily prayers</h1>
            <p className="mt-6 max-w-md text-xl leading-relaxed text-muted">Prayer times, reminders and your progress in one simple app.</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="#features" className="primary-button">See what it does</a>
              <p className="text-muted">Coming soon to iPhone and Android</p>
            </div>
          </div>
          <Image src="/app-home.webp" alt="The Siraj home screen: a greeting, the next prayer with a countdown, and a button to mark each prayer." width={780} height={1688} preload className="mx-auto h-auto max-h-[560px] w-full max-w-[340px] rounded-t-[36px] border border-b-0 border-outline object-cover object-top md:max-h-none md:self-start md:mt-10" />
        </section>
      </div>

      <main>
        <section id="features" className="wrap grid scroll-mt-8 items-center gap-12 py-24 md:grid-cols-2 lg:gap-20 lg:py-32">
          <Image src="/app-prayers.webp" alt="Today’s five prayers in the app. Maghrib is open, with the choices On time, Late and Missed." width={716} height={1142} className="shot order-2 mx-auto max-w-md md:order-1" />
          <div className="order-1 md:order-2">
            <h2 className="text-4xl leading-tight lg:text-5xl">Mark a prayer in one tap</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">Prayed late, or missed one? You can record that as well, for today or any day before.</p>
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="wrap grid gap-12 py-24 md:grid-cols-2 lg:gap-x-20 lg:py-32">
            <div>
              <h2 className="text-4xl leading-tight lg:text-5xl">See your whole month at a glance</h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">A fuller bar means more prayers that day. A moon marks Tahajjud.</p>
            </div>
            <Image src="/app-month.webp" alt="A month calendar in the app, with a bar under each day showing how many prayers were prayed." width={716} height={942} className="shot md:col-start-2 md:row-span-2 md:row-start-1" />
            <Image src="/app-weeks.webp" alt="A chart in the app of the percentage prayed each week." width={716} height={590} className="shot self-end" />
          </div>
        </section>

        <section className="wrap py-24 lg:py-32">
          <h2 className="text-4xl leading-tight lg:text-5xl">Everything else you need</h2>
          <dl className="mt-12 border-t border-border">
            {MORE.map(([title, text]) => (
              <div key={title} className="grid gap-2 border-b border-border py-7 md:grid-cols-2 md:gap-12">
                <dt className="font-serif text-2xl">{title}</dt>
                <dd className="text-lg leading-relaxed text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="privacy" className="border-t border-cell bg-deep">
          <div className="wrap grid gap-8 py-24 md:grid-cols-2 md:gap-12 lg:py-32">
            <h2 className="text-4xl leading-tight text-mint lg:text-5xl">Only you can see your prayers</h2>
            <p className="max-w-md text-lg leading-relaxed text-muted">Your record is private to your account, and your location stays on your phone. You can delete your account and everything in it from the app at any time.</p>
          </div>
        </section>
      </main>

      <footer className="wrap flex flex-wrap items-center justify-between gap-6 py-10 text-muted">
        <span className="text-text"><Brand /></span>
        <p>App pictures use sample data.</p>
      </footer>
      {process.env.NODE_ENV === 'production' && <Analytics />}
    </>
  )
}
