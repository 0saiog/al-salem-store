import { Check, ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cx } from '../lib/format'

interface FieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  error?: string
  optional?: boolean
  hint?: string
  placeholder?: string
  type?: 'text' | 'email' | 'tel' | 'url' | 'password'
  autoComplete?: string
  className?: string
  inputMode?: 'text' | 'email' | 'tel' | 'numeric' | 'url'
  maxLength?: number
  disabled?: boolean
}

export function Field({
  label,
  name,
  value,
  onChange,
  error,
  optional,
  hint,
  placeholder,
  type = 'text',
  autoComplete,
  className,
  inputMode,
  maxLength,
  disabled,
}: FieldProps) {
  const id = `field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}`
  return (
    <div className={cx('field', error && 'has-error', className)}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <span className="field__optional"> (optional)</span>}
      </label>
      <input
        id={id}
        name={name}
        className="field__control"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      />
      {hint && !error && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

interface SelectFieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  options: string[] | { value: string; label: string }[]
  placeholder?: string
  error?: string
  optional?: boolean
  hint?: string
  className?: string
  disabled?: boolean
}

export function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  placeholder = 'Select…',
  error,
  optional,
  hint,
  className,
  disabled,
}: SelectFieldProps) {
  const id = `field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}`
  const normalized = options.map((option) =>
    typeof option === 'string' ? { value: option, label: option } : option,
  )
  return (
    <div className={cx('field', error && 'has-error', className)}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <span className="field__optional"> (optional)</span>}
      </label>
      <div className="select-wrap">
        <select
          id={id}
          name={name}
          className="field__control field__select"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        >
          <option value="">{placeholder}</option>
          {normalized.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="select-wrap__icon" size={16} aria-hidden="true" />
      </div>
      {hint && !error && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

interface TextAreaFieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  error?: string
  optional?: boolean
  hint?: string
  placeholder?: string
  rows?: number
  className?: string
  maxLength?: number
}

export function TextAreaField({
  label,
  name,
  value,
  onChange,
  error,
  optional,
  hint,
  placeholder,
  rows = 5,
  className,
  maxLength,
}: TextAreaFieldProps) {
  const id = `field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}`
  return (
    <div className={cx('field', error && 'has-error', className)}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <span className="field__optional"> (optional)</span>}
      </label>
      <textarea
        id={id}
        name={name}
        className="field__control field__textarea"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      />
      {hint && !error && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

interface CheckboxFieldProps {
  name: string
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
  error?: string
  className?: string
}

export function CheckboxField({ name, checked, onChange, children, error, className }: CheckboxFieldProps) {
  const id = `field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}`
  return (
    <div className={cx('checkbox-field', error && 'has-error', className)}>
      <label className="checkbox" htmlFor={id}>
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <span className="checkbox__box" aria-hidden="true">
          <Check size={12} strokeWidth={3} />
        </span>
        <span className="checkbox__text">{children}</span>
      </label>
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div className="form-alert" role="alert">
      {children}
    </div>
  )
}

export function FormSuccess({ children }: { children: ReactNode }) {
  return (
    <div className="form-success" role="status">
      {children}
    </div>
  )
}
