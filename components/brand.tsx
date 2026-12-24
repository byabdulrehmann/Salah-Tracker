import { Moon } from 'lucide-react'

export function Brand() {
  return (
    <span className="flex items-center gap-3 font-serif text-2xl">
      <span className="grid size-9 place-items-center rounded-full bg-cell text-mint"><Moon size={18} aria-hidden /></span>
      Siraj
    </span>
  )
}

/** The frame around the two pages the app's emails open. */
export function EmailPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen pb-16">
      <header className="border-b border-cell bg-deep pb-9 pt-8">
        <div className="mx-auto max-w-md px-6"><Brand /><h1 className="mt-12 text-4xl leading-tight">{title}</h1></div>
      </header>
      <div className="mx-auto max-w-md px-6 pt-8">{children}</div>
    </main>
  )
}
