import { Snowflake } from 'lucide-react'

type HeaderProps = {
  isChristmasMode: boolean
  onToggle: () => void
}

export default function Header({ isChristmasMode, onToggle }: HeaderProps) {
  return (
    <header>
      <button
        aria-label="Christmas mode"
        aria-pressed={isChristmasMode}
        title="Christmas mode"
        onClick={onToggle}
      >
        <Snowflake aria-hidden="true" />
      </button>
      <button aria-label="Temporary chat">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M2.5 10Q10 7 17.5 10M5 9l.7-4q.2-1.7 2-1.7h4.6q1.8 0 2 1.7l.7 4M8.3 14q1.7-1.6 3.4 0" />
          <circle cx="5.8" cy="14.1" r="2.5" />
          <circle cx="14.2" cy="14.1" r="2.5" />
        </svg>
      </button>
    </header>
  )
}
