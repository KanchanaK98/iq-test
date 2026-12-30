import { EXTRA_TIME_MS } from '../config'
import type { Lifeline } from '../game/round'
import { Icon } from './Icon'

export const LIFELINES: { name: Lifeline; key: string; label: string; hint: string }[] = [
  { name: 'fifty', key: 'q', label: '50/50', hint: 'Remove two wrong answers' },
  { name: 'time', key: 'w', label: `+${EXTRA_TIME_MS / 1000}s`, hint: 'Get extra time' },
  { name: 'skip', key: 'e', label: 'Skip', hint: 'Skip this question and keep your streak' },
]

export function Lifelines({ used, disabled, onUse }: { used: Lifeline[]; disabled: boolean; onUse: (name: Lifeline) => void }) {
  return (
    <div className="lifelines" role="group" aria-label="Lifelines, each works once per round">
      {LIFELINES.map(({ name, key, label, hint }) => (
        <button
          key={name}
          disabled={disabled || used.includes(name)}
          className={used.includes(name) ? 'used' : ''}
          onClick={() => onUse(name)}
          aria-label={`${label}: ${hint}${used.includes(name) ? ' (used)' : ''}`}
          title={hint}
        >
          {name === 'time' ? <><Icon name="clock" size={20} /> +{EXTRA_TIME_MS / 1000}</> : label} <kbd>{key.toUpperCase()}</kbd>
        </button>
      ))}
    </div>
  )
}
