import { Link, type LinkProps } from 'react-router-dom'
import { useGo } from '../../lib/useGo'

/** A Link whose plain click changes pages with a transition. New tab, middle click and so on work as usual. */
export function GoLink({ to, onClick, ...rest }: Omit<LinkProps, 'to'> & { to: string }) {
  const go = useGo()
  return (
    <Link
      to={to}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        go(to)
      }}
      {...rest}
    />
  )
}
