import { gsap } from 'gsap'

export function ripple(el: HTMLElement, x: number, y: number) {
  const rect = el.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height) * 2
  const rippleEl = document.createElement('span')
  rippleEl.style.cssText = `
    position:absolute; border-radius:50%; pointer-events:none;
    width:${size}px; height:${size}px;
    left:${x - rect.left - size / 2}px; top:${y - rect.top - size / 2}px;
    background:rgba(255,255,255,0.08); transform:scale(0);
  `
  el.style.position = 'relative'
  el.style.overflow = 'hidden'
  el.appendChild(rippleEl)
  gsap.to(rippleEl, {
    scale: 1, opacity: 0, duration: 0.5, ease: 'power2.out',
    onComplete: () => rippleEl.remove(),
  })
}

export function pulseOnline(el: HTMLElement) {
  gsap.fromTo(el,
    { scale: 1 },
    { scale: 1.3, duration: 0.6, yoyo: true, repeat: -1, ease: 'power1.inOut', delay: Math.random() * 2 },
  )
}
export function fadeInText(el: HTMLElement, delay = 0) {
  gsap.fromTo(el,
    { opacity: 0, y: 4 },
    { opacity: 1, y: 0, duration: 0.3, delay, ease: 'power2.out' },
  )
}

export function shakeError(el: HTMLElement) {
  gsap.to(el, {
    x: '8px', duration: 0.07, yoyo: true, repeat: 5, ease: 'power2.inOut',
    onComplete: () => gsap.set(el, { x: 0 }),
  })
}

export function bounceIn(el: HTMLElement, delay = 0) {
  gsap.fromTo(el,
    { scale: 0.85, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.4, delay, ease: 'back.out(1.7)' },
  )
}

export function staggerFadeIn(els: HTMLElement[], stagger = 0.06) {
  gsap.fromTo(els,
    { opacity: 0, y: 8 },
    { opacity: 1, y: 0, duration: 0.3, stagger, ease: 'power2.out' },
  )
}