import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

/** Goes to another page with a view transition, so what both pages share (the logo) travels between them.
 * The page that leaves fades into `through`, and the next one comes out of it. */
export function useGo() {
  const navigate = useNavigate()
  return useCallback(
    (to: string, through = '#070a12') => {
      const root = document.getElementById('root')
      if (!root || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        navigate(to)
        return
      }
      const html = document.documentElement
      html.dataset.going = ''
      html.style.setProperty('--going', through)
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            // the router renders on its own time: the new page is ready once the old one leaves the document
            const page = root.firstElementChild
            const observer = new MutationObserver(() => {
              if (page?.isConnected) return
              observer.disconnect()
              resolve()
            })
            observer.observe(root, { childList: true, subtree: true })
            setTimeout(resolve, 400)
            navigate(to)
          }),
      )
      // a skipped transition (hidden tab, for one) still changes the page
      transition.ready.catch(() => {})
      transition.finished.finally(() => delete html.dataset.going)
    },
    [navigate],
  )
}
