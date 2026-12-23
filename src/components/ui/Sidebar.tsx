import { useEffect, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface SidebarItem {
  to: string
  label: string
}

export interface SidebarSection {
  title?: string
  items: SidebarItem[]
}

export interface SidebarProps {
  sections: SidebarSection[]
  header?: ReactNode
  footer?: ReactNode
  /** Controls the off-canvas drawer below the `md` breakpoint. Ignored at `md` and up, where the sidebar is always visible. */
  open?: boolean
  onClose?: () => void
}

// Words only, no icons: the current page is the one inside the parentheses, like the argument in the logo.
export function Sidebar({ sections, header, footer, open = false, onClose }: SidebarProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={cn('fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 md:hidden', !open && 'pointer-events-none opacity-0')}
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(20rem,86vw)] shrink-0 flex-col bg-background transition-[translate,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'md:visible md:relative md:z-10 md:w-sidebar md:translate-x-0 md:border-r md:border-border',
          open ? 'translate-x-0' : 'invisible -translate-x-full',
        )}
      >
        <div className="flex h-20 shrink-0 items-center justify-between px-6">
          {header}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="-mr-2 rounded-full p-2 text-text-muted hover:text-text-primary md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav aria-label="Principal" className="flex-1 overflow-y-auto px-6 pb-6 pt-4">
          {sections.map((section, i) => (
            <div key={section.title ?? i} className={cn(i > 0 && 'mt-8')}>
              {section.title && <p className="mb-1.5 text-sm text-text-muted">{section.title}</p>}
              <ul>
                {section.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end
                      onClick={onClose}
                      className="group flex w-fit items-center rounded-sm py-1.5 text-[1.3rem] font-semibold leading-tight tracking-[-0.035em] text-text-secondary transition-colors duration-300 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-[current=page]:text-primary md:text-[1.15rem]"
                    >
                      <Paren>(</Paren>
                      {item.label}
                      <Paren>)</Paren>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {footer && <div className="p-3 pb-4">{footer}</div>}
      </aside>
    </>
  )
}

function Paren({ children }: { children: string }) {
  return (
    <span
      aria-hidden
      className="inline-block w-0 overflow-hidden text-center opacity-0 transition-[width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-aria-[current=page]:w-[0.42em] group-aria-[current=page]:opacity-100"
    >
      {children}
    </span>
  )
}
