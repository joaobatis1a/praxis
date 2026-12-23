import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import './field.css'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  endAdornment?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, id, endAdornment, ...props }, ref) => {
    const generatedId = useId()
    const inputId = id ?? generatedId

    return (
      <Field label={label} htmlFor={inputId} hint={hint} error={error}>
        <div className="relative">
          <input ref={ref} id={inputId} aria-invalid={!!error} className={cn('field', endAdornment && 'pr-10', className)} {...props} />
          {endAdornment && <div className="absolute right-0 top-1/2 -translate-y-1/2">{endAdornment}</div>}
        </div>
      </Field>
    )
  },
)

Input.displayName = 'Input'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
}

/** Grows with what is written. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, label, hint, id, ...props }, ref) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <Field label={label} htmlFor={inputId} hint={hint}>
      <textarea ref={ref} id={inputId} className={cn('field field-area', className)} {...props} />
    </Field>
  )
})

Textarea.displayName = 'Textarea'

interface FieldProps {
  label?: ReactNode
  htmlFor?: string
  hint?: ReactNode
  error?: string
  children: ReactNode
  className?: string
}

/** Label above, control, and what helps to fill it below. */
export function Field({ label, htmlFor, hint, error, children, className }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-0.5', className)}>
      {label &&
        (htmlFor ? (
          <label htmlFor={htmlFor} className="field-label">
            {label}
          </label>
        ) : (
          <span className="field-label">{label}</span>
        ))}
      {children}
      {error ? <span className="field-hint text-error">{error}</span> : hint ? <span className="field-hint text-text-muted">{hint}</span> : null}
    </div>
  )
}
