
import { useState } from 'react'
import { Menu, X, Globe } from 'lucide-react'

const links = [
  { name: 'Home', href: '#home' },
  { name: 'Community', href: '#community' },
  { name: 'Opportunities', href: '#opportunities' },
  { name: 'Services', href: '#services' },
  { name: 'About', href: '#about' }
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

        <a href="#home" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-kenya-green text-white">
            <Globe size={23} />
          </span>

          <span>
            <strong className="block font-heading text-lg leading-tight text-kenya-green">
              KENYA HUB
            </strong>
            <small className="text-xs text-gray-500">
              Community solutions
            </small>
          </span>
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {links.map(link => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm font-semibold text-gray-600 transition hover:text-kenya-green"
            >
              {link.name}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <a href="#report" className="rounded-lg bg-kenya-green px-5 py-3 text-sm font-bold text-white transition hover:bg-green-900">
            Report a problem
          </a>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg border p-2 md:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div className="border-t bg-white p-5 md:hidden">
          {links.map(link => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 font-semibold text-gray-700 hover:bg-green-50"
            >
              {link.name}
            </a>
          ))}

          <a
            href="#report"
            onClick={() => setOpen(false)}
            className="mt-3 block rounded-lg bg-kenya-green p-3 text-center font-bold text-white"
          >
            Report a problem
          </a>
        </div>
      )}
    </header>
  )
}