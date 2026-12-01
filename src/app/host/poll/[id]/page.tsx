'use client'

import Link from 'next/link'
import { memo, use, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { useQRCode } from 'next-qrcode'
import { Brand, Delay, StatPill } from '@/components/ui'
import { usePollView } from '@/lib/use-poll-view'
import { pollColors } from '@/lib/poll-colors'
import type { HostPollView } from '@/types/poll'

const qrOptions = { errorCorrectionLevel: 'M' as const, margin: 2, width: 320 }

function canScan(url: string) {
  try {
    const parsed = new URL(url)
    return ['http:', 'https:'].includes(parsed.protocol) &&
      !['localhost', '127.0.0.1', '0.0.0.0', '[::1]'].includes(parsed.hostname)
  } catch { return false }
}

const SharePoll = memo(function SharePoll({ defaultUrl, id }: { defaultUrl: string | null; id: string }) {
  const { Canvas } = useQRCode()
  const [url, setUrl] = useState(defaultUrl ?? '')
  const [copied, setCopied] = useState(false)
  const [copyHint, setCopyHint] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const qrUrl = canScan(url) ? url : ''

  const copy = async () => {
    let successful = false
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(url); successful = true } catch { /* Use selection below. */ }
    }
    if (!successful && input.current) {
      input.current.focus()
      input.current.select()
      try { successful = document.execCommand('copy') } catch { /* Clipboard may be blocked. */ }
    }
    setCopied(successful)
    setCopyHint(successful ? '' : 'Tryck Ctrl+C eller Cmd+C för att kopiera den markerade länken.')
    if (successful) window.setTimeout(() => setCopied(false), 1800)
  }

  return <section className="glass h-full p-6 sm:p-7" aria-labelledby="poll-share-title">
    <p className="eyebrow">    Bjud in deltagare</p>
        <h2 id="poll-share-title" className="mt-2 text-2xl font-bold">Skanna för att rösta</h2>
    <div className="qr-frame mx-auto mt-6 flex aspect-square w-full max-w-[360px] items-center justify-center p-4">
      {qrUrl ? <Canvas text={qrUrl} options={qrOptions} /> : <p className="max-w-56 text-center text-sm font-semibold text-slate-700">Ange en nätverksadress nedan för att skapa QR-koden.</p>}
    </div>
    <div className="glass-soft mt-6 flex items-center justify-between gap-4 px-5 py-4">
      <span className="eyebrow">Omröstningskod</span><strong className="font-mono text-3xl font-extrabold tracking-[.08em]">{id}</strong>
    </div>
    <label className="mt-5 block"><span className="label">Deltagarlänk</span><input ref={input} className="field text-sm" value={url} onChange={(event) => { setUrl(event.target.value); setCopied(false); setCopyHint('') }} /></label>
    <p className="text-muted mt-2 text-xs">Dela den här länken med deltagarna. Vid lokal värdning måste deras telefoner vara på samma nätverk.</p>
    <button className="btn-secondary mt-4 w-full" type="button" disabled={!qrUrl} onClick={copy}>{copied ? 'Kopierad!' : 'Kopiera omröstningslänk'}</button>
    {copyHint && <p className="text-muted mt-2 text-xs" role="status">{copyHint}</p>}
  </section>
})

function PollChart({ view, working, onEnd, onLeave }: {
  view: HostPollView
  working: boolean
  onEnd: () => void
  onLeave: (modify: boolean) => void
}) {
  return <section className="glass h-full p-6 sm:p-8" aria-labelledby="poll-chart-title">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="eyebrow">{view.phase === 'open' ? 'Live-resultat' : 'Slutresultat'}</p><h2 id="poll-chart-title" className="mt-2 text-2xl font-bold">{view.question}</h2></div>
      <StatPill accent={view.phase === 'open' ? 'cyan' : 'mint'}>{view.phase === 'open' ? 'Öppen' : 'Avslutad'}</StatPill>
    </div>
    <div className="glass-soft mt-7 flex items-baseline justify-between gap-3 px-5 py-4" aria-live="polite">
      <span className="font-semibold">Inskickade</span><strong className="text-3xl font-extrabold tabular-nums">{view.submissionCount}</strong>
    </div>
    <div className="mt-8 space-y-5" aria-label="Röstfördelning">
      {view.options.map((option, index) => {
        const count = view.voteCounts[option.id] ?? 0
        const percent = view.submissionCount ? Math.round(count / view.submissionCount * 100) : 0
        return <div className="poll-result-row" key={option.id} style={{ '--poll-rgb': pollColors[index] } as CSSProperties}>
          <div className="mb-2 flex items-baseline justify-between gap-3"><span className="min-w-0 font-semibold">{option.text}</span><strong className="shrink-0 tabular-nums">{count} <span className="text-muted text-xs font-medium">({percent}%)</span></strong></div>
          <div className="poll-bar-track"><span className="poll-bar-fill" style={{ width: `${percent}%` }} /></div>
        </div>
      })}
    </div>
    <p className="text-muted mt-8 text-sm">{view.phase === 'open' ? 'Diagrammet uppdateras när deltagare skickar in.' : view.endedAutomatically ? 'Omröstningen stängdes efter en timme. Deltagarna kan se slutresultatet.' : 'Deltagarna kan nu se de här resultaten på sina enheter.'}</p>
    <div className="mt-5 flex flex-wrap gap-3">
      {view.phase === 'open'
        ? <button className="btn-cancel" type="button" disabled={working} onClick={onEnd}>{working ? 'Avslutar omröstningen…' : 'Avsluta omröstningen'}</button>
        : <>
          <button className="btn-secondary" type="button" disabled={working} onClick={() => onLeave(true)}>Ändra omröstningen</button>
          <button className="btn-primary btn-success" type="button" disabled={working} onClick={() => onLeave(false)}>{working ? 'Stänger…' : 'Stäng och gå till Hem'}</button>
        </>}
    </div>
  </section>
}

export default function HostPoll({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [hostToken, setHostToken] = useState('')
  const [working, setWorking] = useState(false)
  const { view, applyView, error, setError } = usePollView<HostPollView>(id, 'host', hostToken)

  useEffect(() => {
    const token = localStorage.getItem(`host:poll:${id}`) ?? ''
    setHostToken(token)
    if (!token) setError('Värdåtkomst är endast tillgänglig i webbläsaren som skapade den här omröstningen.')
  }, [id, setError])

  const end = async () => {
    if (working) return
    setWorking(true)
    try {
      const response = await fetch(`/api/polls/${id}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-host-token': hostToken },
        body: JSON.stringify({ action: 'end' }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Kunde inte avsluta omröstningen')
      applyView(result)
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Kunde inte avsluta omröstningen')
    } finally { setWorking(false) }
  }

  const leave = async (modify: boolean) => {
    if (working || !view) return
    setWorking(true)
    try {
      const response = await fetch(`/api/polls/${id}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-host-token': hostToken },
        body: JSON.stringify({ action: 'close' }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Kunde inte stänga omröstningen')
      if (modify) sessionStorage.setItem('poll:draft', JSON.stringify({ question: view.question, options: view.options.map((option) => option.text) }))
      localStorage.removeItem(`host:poll:${id}`)
      window.location.assign(modify ? '/host/dashboard/polls/new' : '/host/dashboard')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Kunde inte stänga omröstningen')
      setWorking(false)
    }
  }

  return <main className="app-shell"><div className="surface">
    <header className="container-game flex flex-wrap items-center justify-between gap-4 py-5 sm:py-7"><Link href="/host/dashboard" aria-label="Tillbaka till Hem"><Brand /></Link><StatPill accent="mint"><span className="live-dot" /> Värd för omröstning</StatPill></header>
    {error && <div className="container-game"><p className="notice mb-5" role="alert">{error}</p></div>}
    {!view && !error && <div className="container-game glass mt-8 flex min-h-72 items-center justify-center"><p className="text-muted">Förbereder din omröstning…</p></div>}
    {view && <div className="container-game pb-16 animate-in">
      <div className="mb-8"><p className="eyebrow">{view.phase === 'open' ? 'Redo för svar' : 'Omröstningen är slut'}</p><h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">{view.phase === 'open' ? 'Din omröstning är live.' : 'Omröstningsresultat'}</h1><p className="text-muted mt-3">{view.phase === 'open' ? 'Dela länken eller QR-koden. Varje webbläsare kan svara en gång på omröstningen.' : view.endedAutomatically ? 'Omröstningen stängdes automatiskt efter en timme. Alla kan se slutsummorna.' : 'Svaren är stängda. Alla kan se slutsummorna.'}</p></div>
      <div className="grid gap-5 lg:grid-cols-2"><Delay index={1}><PollChart view={view} working={working} onEnd={end} onLeave={leave} /></Delay><Delay index={2}><SharePoll key={id} defaultUrl={view.joinUrl} id={id} /></Delay></div>
    </div>}
  </div></main>
}
