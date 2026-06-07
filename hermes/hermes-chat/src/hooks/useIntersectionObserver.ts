import { useEffect, useRef, useState } from 'react'

export function useIntersectionObserver(
  options?: IntersectionObserverInit,
): [React.RefObject<HTMLElement | null>, boolean] {
  const ref = useRef<HTMLElement>(null)
  const [isIntersecting, setIntersecting] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setIntersecting(entry.isIntersecting),
      options,
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [options])

  return [ref, isIntersecting]
}
