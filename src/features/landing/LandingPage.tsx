import { useEffect } from 'react'
import Lenis from 'lenis'
import { Dots } from './fx/Dots'
import { Footer } from './fx/Footer'
import { Header } from './fx/Header'
import { Hero } from './fx/Hero'
import { useCurrentSection } from './fx/hooks'
import { Modules } from './fx/Modules'
import { Today } from './fx/Today'
import { You } from './fx/You'
import './fx/landing.css'

// The whole page speaks in functions, like the logo: something goes in, the result comes out.
// There are no blocks of colour; the page itself changes tone with the section being read, over
// the dots that come together when it opens.
export function LandingPage() {
  const { tone, arg } = useCurrentSection()

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 })
    return () => lenis.destroy()
  }, [])

  return (
    <div className="dark fx" data-tone-now={tone}>
      <Dots tone={tone} />
      <Header arg={arg} />
      <main>
        <Hero />
        <Today />
        <Modules />
        <You />
      </main>
      <Footer />
    </div>
  )
}
