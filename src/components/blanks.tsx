import { ChevronDown } from 'lucide-react'

/** A blank in a sentence with a few answers: the real select lies over the chosen words. */
export function Pick({ label, value, options, onChange }: {
  label: string
  value: string
  options: { value: string; label: string; short?: string }[]
  onChange: (value: string) => void
}) {
  const chosen = options.find((o) => o.value === value) ?? options[0]
  return (
    <span className="blank">
      <span aria-hidden>{chosen.short ?? chosen.label}<ChevronDown className="ml-[0.12em] inline h-[0.62em] w-[0.62em] align-[0.02em]" strokeWidth={3.2} /></span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </span>
  )
}

/** A blank for a number, as wide as what's in it. */
export function Type({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <span className="blank">
      <input
        aria-label={label}
        type="number"
        inputMode="decimal"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: `${Math.min(12, Math.max(1, value.length)) + 0.35}ch` }}
      />
    </span>
  )
}
