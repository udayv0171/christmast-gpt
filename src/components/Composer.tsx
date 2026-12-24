import ComposerArt from './ComposerArt'
import { useLayoutEffect, useRef } from 'react'
import { ArrowUp, Mic, Plus } from 'lucide-react'

type Props = {
  placeholder: string
  value: string
  onChange: (text: string) => void
  onSubmit?: () => void
}

export default function Composer({ placeholder, value, onChange, onSubmit }: Props) {
  const hasText = value.length > 0
  const field = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const input = field.current!
    input.style.height = 'auto'
    input.style.height = input.scrollHeight + 'px'
  }, [value])

  return (
    <div className="composer">
      {onSubmit && <ComposerArt />}
      <button aria-label="Add"><Plus strokeWidth={1.8} /></button>
      <textarea
        aria-label={placeholder}
        placeholder={placeholder}
        rows={1}
        ref={field}
        value={value}
        maxLength={onSubmit ? 300 : undefined}
        onChange={event => {
          const next = event.currentTarget.value
          if (!onSubmit || next.length <= 300 || next.length < value.length) onChange(next)
          else onChange(next.slice(0, 300).replace(/[\uD800-\uDBFF]$/, ''))
        }}
        onKeyDown={event => {
          if (onSubmit && event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            if (!event.repeat) onSubmit()
          }
        }}
      />
      <button className="model">6.3 Astra <span>Medium</span></button>
      <button aria-label="Microphone"><Mic /></button>
      <button onClick={hasText ? onSubmit : undefined} className={hasText ? 'send' : 'voice'} aria-label={hasText ? 'Send' : 'Voice'}>
        {hasText ? <ArrowUp strokeWidth={2.2} /> : (
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path strokeWidth="1.8" d="M4 8v4M8 3.5v13M12.4 5.5v8.5M16.6 8.5v3"/>
          </svg>
        )}
      </button>
    </div>
  )
}
