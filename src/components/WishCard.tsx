import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { drawWish, type Wish } from './drawWish'
import './wishCard.css'

export type { Wish }

export default function WishCard({ wish, onDismiss }: { wish: Wish; onDismiss: () => void }) {
  const layer = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLCanvasElement>(null)
  const close = useRef<() => void>(() => {})
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useLayoutEffect(() => {
    const root = layer.current!
    const main = root.parentElement!
    const home = main.querySelector('.home')!
    const environment = main.querySelector('.christmas-environment')!
    const panel = root.firstElementChild!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let cancelled = false
    let closing = false
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ paused: true })
      timeline.to(home, { autoAlpha: 0, duration: .32 }, 0)
        .to(environment, { opacity: .19, duration: .75 }, .75)
        .fromTo(panel, { autoAlpha: 0, y: reduced ? 0 : 35, rotation: reduced ? 0 : -2.4 },
          { autoAlpha: 1, y: 0, rotation: 0, duration: .85, ease: 'power3.out' }, 1.12)
      if (reduced) timeline.timeScale(14)
      close.current = () => {
        if (closing) return
        closing = true
        if (!timeline.progress()) return onDismiss()
        timeline.eventCallback('onReverseComplete', onDismiss).timeScale(reduced ? 16 : 3).reverse()
      }
      queueMicrotask(() => {
        if (cancelled) return
        drawWish(paper.current!, wish).then(() => {
          if (!cancelled) setReady(true)
        }).catch(() => {
          if (!cancelled) setError('Card preview unavailable. Please try again.')
        })
        environment.dispatchEvent(new Event('wish'))
        timeline.play()
        root.focus({ preventScroll: true })
      })
    })
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') close.current()
    }
    window.addEventListener('keydown', escape)
    return () => {
      cancelled = true
      window.removeEventListener('keydown', escape)
      ctx.revert()
    }
  }, [wish, onDismiss])

  async function download() {
    try {
      setError('')
      const image = paper.current!
      const blob = await new Promise<Blob | null>(resolve => image.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error()
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'christmas-wish-' + wish.number + '.png'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } catch {
      setError('Could not download your card. Please try again.')
    }
  }

  return (
    <div className="wish-layer" ref={layer} tabIndex={-1} aria-label="Christmas wish card">
      <div className="wish-panel">
        <canvas ref={paper} aria-label={wish.text} role="img"
          onPointerMove={event => {
            if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
            const card = event.currentTarget
            const x = event.nativeEvent.offsetX / card.clientWidth - .5
            const y = event.nativeEvent.offsetY / card.clientHeight - .5
            if (card.clientHeight < 700) card.style.transform = `perspective(1100px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg)`
          }}
          onPointerLeave={event => { event.currentTarget.style.transform = '' }}
        />
        {!ready && error && <p className="wish-fallback">{wish.text}</p>}
        <div className="wish-actions">
          <button disabled={!ready} onClick={download}>Download card</button>
          <button onClick={() => close.current()}>Make another wish</button>
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  )
}
