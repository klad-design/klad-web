'use client'

import { useLayoutEffect, useRef } from 'react'

const offsets = [[0, 0], [71, 50], [22, 96], [115, 28], [46, 64], [90, 118], [12, 38], [130, 92]]

function grainTile() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 400
  const context = tile.getContext('2d')
  if (!context)
    return null
  const frame = context.createImageData(400, 400)
  const samples = new Float32Array(401 * 401)
  for (let i = 0; i < samples.length; i++)
    samples[i] = (Math.random() - 0.5) * 105

  // Overlapping 2×2 samples match the original grain's contrast and soft edges.
  for (let y = 0; y < 400; y++) {
    for (let x = 0; x < 400; x++) {
      const i = y * 401 + x
      const shade = Math.min(211, Math.max(36, 67 + samples[i] + samples[i + 1] + samples[i + 401] + samples[i + 402]))
      const pixel = (y * 400 + x) * 4
      frame.data[pixel] = frame.data[pixel + 1] = frame.data[pixel + 2] = shade
      frame.data[pixel + 3] = 255
    }
  }
  context.putImageData(frame, 0, 0)
  return tile
}

export function PageNoise() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const grain = ref.current!
    let animation: Animation | undefined
    let url = ''
    let disposed = false
    function position() {
      // Keep the tile over the top edge during Safari's negative overscroll.
      const offset = ((window.scrollY % 150) + 150) % 150
      grain.style.translate = `0 ${-offset}px`
    }
    function visibility() {
      if (document.hidden)
        animation?.pause()
      else
        animation?.play()
    }
    grainTile()?.toBlob(async (blob) => {
      if (!blob || disposed)
        return
      url = URL.createObjectURL(blob)
      const image = new Image()
      image.src = url
      try {
        await image.decode()
      }
      catch {
        return
      }
      if (disposed)
        return
      grain.style.backgroundImage = `url("${url}")`
      // Shift a painted tile in discrete steps instead of repainting the viewport.
      const frames = [...offsets, offsets[0]].map(([x, y]) => ({
        transform: `translate3d(${-x}px, ${-y}px, 0)`,
        easing: 'step-end',
      }))
      animation = grain.animate(frames, { duration: offsets.length * 1000 / 30, iterations: Infinity })
      visibility()
    })
    position()
    window.addEventListener('scroll', position, { passive: true })
    document.addEventListener('visibilitychange', visibility)
    return () => {
      disposed = true
      animation?.cancel()
      if (url)
        URL.revokeObjectURL(url)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('scroll', position)
    }
  }, [])
  return <div data-page-noise aria-hidden="true" inert><div ref={ref} /></div>
}
