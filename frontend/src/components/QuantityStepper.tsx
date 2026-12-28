import { Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cx } from '../lib/format'

interface QuantityStepperProps {
  value: number
  min?: number
  onChange: (value: number) => void
  label: string
  compact?: boolean
  disabled?: boolean
}

export function QuantityStepper({ value, min = 1, onChange, label, compact, disabled }: QuantityStepperProps) {
  const [text, setText] = useState(String(value))

  useEffect(() => {
    setText(String(value))
  }, [value])

  const commit = () => {
    const parsed = Number.parseInt(text, 10)
    if (Number.isFinite(parsed) && parsed >= 1) {
      onChange(Math.min(99999, Math.max(min, parsed)))
    } else {
      setText(String(value))
    }
  }

  return (
    <div className={cx('qty', compact && 'qty--compact')} role="group" aria-label={label}>
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label={`Decrease ${label}`}
      >
        <Minus size={14} aria-hidden="true" />
      </button>
      <input
        className="qty__input"
        value={text}
        onChange={(event) => setText(event.target.value.replace(/[^\d]/g, '').slice(0, 5))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commit()
            event.currentTarget.blur()
          }
        }}
        inputMode="numeric"
        aria-label={label}
        disabled={disabled}
      />
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(Math.min(99999, value + 1))}
        disabled={disabled || value >= 99999}
        aria-label={`Increase ${label}`}
      >
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  )
}
