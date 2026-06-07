import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import styles from './Input.module.css'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  icon?: React.ReactNode
  iconRight?: React.ReactNode
  inputSize?: 'sm' | 'md' | 'lg'
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  hint,
  icon,
  iconRight,
  inputSize = 'md',
  className,
  id,
  ...props
}, ref) => {
  const inputId = id || `input-${Math.random().toString(36).slice(2)}`
  return (
    <div className={styles.wrapper}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <div className={cn(styles.inputWrapper, error && styles.hasError, styles[inputSize])}>
        {icon && <span className={styles.iconLeft}>{icon}</span>}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            styles.input,
            icon ? styles.withIconLeft : undefined,
            iconRight ? styles.withIconRight : undefined,
            className,
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...props}
        />
        {iconRight && <span className={styles.iconRight}>{iconRight}</span>}
      </div>
      {error && <p id={`${inputId}-error`} className={styles.error} role="alert">{error}</p>}
      {!error && hint && <p id={`${inputId}-hint`} className={styles.hint}>{hint}</p>}
    </div>
  )
})

Input.displayName = 'Input'
