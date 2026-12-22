'use client'

import { useLenis } from 'lenis/react'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef } from 'react'

import { captureImprint } from '@/components/captureImprint'
import { useReducedMotion } from '@/components/useReducedMotion'

const storageKey = 'klad-page-imprints-v4'

function encode(canvas: HTMLCanvasElement) {
  return new Promise<string>((resolve, reject) => {
    // Only shrink the stored copy. The live transition uses the full viewport.
    let source = canvas
    const scale = 1600 / Math.max(canvas.width, canvas.height)
    if (scale < 1) {
      source = document.createElement('canvas')
      source.width = Math.max(1, Math.round(canvas.width * scale))
      source.height = Math.max(1, Math.round(canvas.height * scale))
      const context = source.getContext('2d')
      if (!context)
        throw new Error('Imprint resize failed')
      context.drawImage(canvas, 0, 0, source.width, source.height)
    }
    source.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Imprint encoding failed'))
        return
      }
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    }, 'image/webp', 1)
  })
}

export function PageImprints() {
  const pathname = usePathname()
  const layerRef = useRef<HTMLDivElement>(null)
  const canvasesRef = useRef<HTMLCanvasElement[]>([])
  const pendingRef = useRef<ReturnType<typeof captureImprint> | null>(null)
  const pendingHashRef = useRef('')
  const mergeRef = useRef(Promise.resolve())
  const encodedRef = useRef<Promise<string>[]>([])
  const pathRef = useRef(pathname)
  const reducedMotion = useReducedMotion()

  useLenis((lenis) => {
    if (pathname !== '/' || !lenis.options.infinite || window.location.hash)
      return
    const loop = document.querySelector<HTMLElement>('.home-loop')
    if (loop && layerRef.current) {
      // Carry the same imprint through both copies of the looping hero.
      const top = lenis.scroll > lenis.limit / 2 ? loop.getBoundingClientRect().top + window.scrollY : 0
      layerRef.current.style.setProperty('--imprint-top', `${top}px`)
    }
  })

  useEffect(() => {
    let cancelled = false
    try {
      // Old snapshots may contain case studies, so discard that session cache.
      sessionStorage.removeItem('klad-page-imprints-v3')
      const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) || '[]')
      if (Array.isArray(saved)) {
        mergeRef.current = Promise.all(saved.slice(0, 2).map(async (src, index) => {
          if (typeof src !== 'string' || !/^data:image\/(?:png|webp);base64,/.test(src))
            return
          const image = new Image()
          image.src = src
          try {
            await image.decode()
            if (cancelled)
              return
            const canvas = canvasesRef.current[index]
            canvas.width = image.width
            canvas.height = image.height
            canvas.getContext('2d')?.drawImage(image, 0, 0)
            encodedRef.current[index] = Promise.resolve(src)
          }
          catch {
            // A damaged stored image must not interrupt navigation.
          }
        })).then(() => {})
      }
    }
    catch {
      // Storage can be disabled; the effect still works for client navigations.
    }

    function capture(hash = '') {
      pendingRef.current = null
      pendingHashRef.current = hash
      if (pathRef.current.startsWith('/work/'))
        return
      const root = document.querySelector<HTMLElement>('[data-page-content]')
      if (root)
        pendingRef.current = captureImprint(root).catch(() => null)
    }

    function onClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('data-case-option') || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.download || (link.target && link.target !== '_self'))
        return
      const url = new URL(link.href)
      if (url.origin === location.origin && url.pathname !== pathRef.current)
        capture(url.hash.slice(1))
    }

    function onPopState() {
      if (location.pathname !== pathRef.current)
        capture()
    }

    document.addEventListener('click', onClick, true)
    window.addEventListener('popstate', onPopState)
    return () => {
      cancelled = true
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  useEffect(() => {
    if (reducedMotion)
      canvasesRef.current.forEach(canvas => canvas.getAnimations().forEach(animation => animation.cancel()))
  }, [reducedMotion])

  useLayoutEffect(() => {
    const [canvas, older] = canvasesRef.current
    const pending = pendingRef.current
    const hash = pendingHashRef.current
    if (pathRef.current !== pathname && pending) {
      // Keep navigation order when SVG decoding finishes after a later capture.
      mergeRef.current = mergeRef.current.then(async () => {
        const snapshot = await pending
        if (!snapshot || !canvas.isConnected)
          return
        canvasesRef.current.forEach(canvas => canvas.getAnimations().forEach(animation => animation.cancel()))
        // Keep only two previous pages, without baking their opacity into the ink.
        older.width = canvas.width
        older.height = canvas.height
        if (canvas.width && canvas.height)
          older.getContext('2d')?.drawImage(canvas, 0, 0)
        canvas.width = snapshot.width
        canvas.height = snapshot.height
        const context = canvas.getContext('2d')
        if (context) {
          context.drawImage(snapshot, 0, 0)
          // Invalidate stale history before encoding, including on quota failure.
          try {
            sessionStorage.removeItem(storageKey)
          }
          catch {
            // Private browsing can disable storage.
          }
          const saved = [encode(canvas).catch(() => ''), ...encodedRef.current.slice(0, 1)]
          encodedRef.current = saved
          void Promise.all(saved).then(([latest, previous]) => {
            if (latest && encodedRef.current === saved && canvas.isConnected)
              sessionStorage.setItem(storageKey, JSON.stringify(previous ? [latest, previous] : [latest]))
          }).catch(() => {
            // A full or unavailable store must never interrupt navigation.
          })
          if (pathRef.current === pathname && !pathname.startsWith('/work/') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            canvas.animate([
              { opacity: 0.7, filter: 'blur(2px)' },
              { opacity: 0.5, filter: 'blur(4px)' },
            ], { duration: 800, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
            if (older.width)
              older.animate([{ opacity: 0.5 }, { opacity: 0.3 }], { duration: 800, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
          }
        }
      })
    }
    pathRef.current = pathname
    pendingRef.current = null
    pendingHashRef.current = ''

    const frame = requestAnimationFrame(() => {
      let target: HTMLElement | null = null
      try {
        target = hash ? document.getElementById(decodeURIComponent(hash)) : null
      }
      catch {
        // Malformed fragments must not interrupt navigation.
      }
      // Hash scrolling can arrive after this frame; anchor to its destination.
      const top = target ? target.getBoundingClientRect().top + window.scrollY : window.scrollY
      layerRef.current!.style.setProperty('--imprint-top', `${top}px`)
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname])

  return (
    <div ref={layerRef} className="page-imprints" data-work={pathname === '/work' || undefined} hidden={pathname.startsWith('/work/')} aria-hidden="true" inert>
      <div className="page-imprints-ink">
        {[0, 1].map(index => (
          <canvas
            key={index}
            ref={(canvas) => {
              if (canvas)
                canvasesRef.current[index] = canvas
            }}
            width={0}
            height={0}
          />
        ))}
      </div>
    </div>
  )
}
