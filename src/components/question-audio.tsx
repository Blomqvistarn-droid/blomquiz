'use client'

import { useEffect, useRef } from 'react'

export function QuestionAudio({ src, autoplay, delayMs, elapsedMs, className }: { src: string; autoplay: boolean; delayMs: number; elapsedMs: number; className?: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const initialRemaining = useRef(Math.max(0, delayMs - elapsedMs))

  useEffect(() => {
    if (!autoplay) return
    const timer = setTimeout(() => { audio.current?.play().catch(() => {}) }, initialRemaining.current)
    return () => clearTimeout(timer)
  }, [autoplay])

  return <audio ref={audio} src={src} controls preload="auto" className={className} />
}
