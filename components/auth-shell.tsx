import { Moon } from 'lucide-react'

/** The two-part frame around sign in and sign up. */
export default function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-sidebar p-14 lg:flex">
        <div className="flex items-center gap-3"><span className="brand-mark"><Moon size={18} /></span><span className="font-serif text-xl">Siraj</span></div>
        <div>
          <p lang="ar" dir="rtl" className="text-left text-4xl leading-relaxed text-primary">السَّلَامُ عَلَيْكُمْ</p>
          <p className="mt-5 max-w-md font-serif text-5xl leading-tight">Keep track of your five daily prayers.</p>
        </div>
        <p className="text-sm text-muted-foreground">Only you can see your prayers.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 flex items-center gap-3 lg:hidden"><span className="brand-mark"><Moon size={18} /></span><span className="font-serif text-xl">Siraj</span></div>
          <h1 className="font-serif text-4xl">{title}</h1>
          {children}
        </div>
      </section>
    </main>
  )
}
