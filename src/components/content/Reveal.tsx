'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Lightweight scroll-reveal wrapper.
 * Content is fully visible by default (no-JS safe); the hidden initial
 * state is applied only after mount, only when IntersectionObserver is
 * available, and the global prefers-reduced-motion reset in globals.css
 * makes the transition effectively instant for reduced-motion users.
 */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [armed, setArmed] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    setArmed(true)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
          }
        }
      },
      { threshold: 0.12 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`${className} ${armed ? 'reveal' : ''} ${visible ? 'reveal-visible' : ''}`.trim()}
    >
      {children}
    </div>
  )
}
