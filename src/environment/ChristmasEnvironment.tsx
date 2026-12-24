import { useEffect, useRef } from 'react'
import './environment.css'

export default function ChristmasEnvironment() {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = container.current
    if (!host) return

    let cancelled = false
    let dispose: (() => void) | undefined
    void import('./createRenderer').then(({ createRenderer }) => {
      if (!cancelled) dispose = createRenderer(host)
    }).catch(error => console.warn('Christmas environment unavailable', error))

    return () => {
      cancelled = true
      dispose?.()
    }
  }, [])

  return <div className="christmas-environment" ref={container} aria-hidden="true" />
}
