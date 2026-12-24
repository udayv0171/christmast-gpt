import { useState } from 'react'
import { ArrowUp, Mic, Plus } from 'lucide-react'

export default function Composer({ placeholder }: { placeholder: string }) {
  const [hasText, setHasText] = useState(false)

  return (
    <div className="composer">
      <button aria-label="Add"><Plus strokeWidth={1.8} /></button>
      <textarea
        aria-label={placeholder}
        placeholder={placeholder}
        rows={1}
        onChange={({ currentTarget: input }) => {
          setHasText(input.value.length > 0)
          input.style.height = 'auto'
          input.style.height = input.scrollHeight + 'px'
        }}
      />
      <button className="model">6.3 Astra <span>Medium</span></button>
      <button aria-label="Microphone"><Mic /></button>
      <button className={hasText ? 'send' : 'voice'} aria-label={hasText ? 'Send' : 'Voice'}>
        {hasText ? <ArrowUp strokeWidth={2.2} /> : (
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path strokeWidth="1.8" d="M4 8v4M8 3.5v13M12.4 5.5v8.5M16.6 8.5v3"/>
          </svg>
        )}
      </button>
    </div>
  )
}
