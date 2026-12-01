'use client'

import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { Brand, StatPill } from '@/components/ui'
import { useGameView } from '@/lib/use-game-view'
import type { HostGameView } from '@/types/game'
import Lobby from './lobby'
import Quiz from './quiz'
import Results from './results'
import { TeamSetup } from './team-setup'

export default function HostGame({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [hostToken, setHostToken] = useState('')
  const [closing, setClosing] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const { view, applyView, error, setError, now } = useGameView<HostGameView>(id, 'host', hostToken)

  useEffect(() => {
    const savedToken = localStorage.getItem(`host:${id}`) ?? ''
    setHostToken(savedToken)
    if (!savedToken) {
      setError('Värdåtkomst är endast tillgänglig i webbläsaren som skapade det här spelet.')
      return
    }
  }, [id, setError])

  const act = async (action: string) => {
    try {
      const response = await fetch(`/api/games/${id}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-host-token': hostToken },
        body: JSON.stringify({ action }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      applyView(result)
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Kunde inte uppdatera spelet')
    }
  }

  const teamAct = async (body: Record<string, unknown>) => {
    try {
      const response = await fetch(`/api/games/${id}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-host-token': hostToken },
        body: JSON.stringify(body),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      applyView(result)
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Kunde inte uppdatera lagen')
    }
  }

  const returnHome = async () => {
    if (closing) return
    setClosing(true)
    try {
      const response = await fetch(`/api/games/${id}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-host-token': hostToken },
        body: JSON.stringify({ action: 'close' }),
      })
      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || 'Kunde inte stänga sessionen')
      }
      localStorage.removeItem(`host:${id}`)
      window.location.assign('/host/dashboard')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Kunde inte stänga sessionen')
      setClosing(false)
    }
  }

  const cancelQuiz = async () => {
    if (cancelling) return
    setCancelling(true)
    try {
      const response = await fetch(`/api/games/${id}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-host-token': hostToken },
        body: JSON.stringify({ action: 'cancel' }),
      })
      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || 'Kunde inte avbryta quizet')
      }
      localStorage.removeItem(`host:${id}`)
      window.location.assign('/host/dashboard')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Kunde inte avbryta quizet')
      setCancelling(false)
    }
  }

  return <main className="app-shell">
    <div className="surface">
      <header className="container-game flex flex-wrap items-center justify-between gap-4 py-5 sm:py-7">
        <Link href="/host/dashboard" aria-label="Tillbaka till quizbiblioteket"><Brand /></Link>
        <div className="flex items-center gap-3">
          <StatPill accent="mint"><span className="live-dot" /> Värdrum</StatPill>
          <span className="text-muted hidden text-xs font-semibold sm:inline">#{id.slice(0, 8).toUpperCase()}</span>
        </div>
      </header>
      {error && <div className="container-game"><p role="alert" className="notice mb-5">{error}</p></div>}
      {!view && !error && <div className="container-game glass mt-8 flex min-h-72 flex-col items-center justify-center gap-5 text-center animate-in">
        <div className="flex gap-2"><span className="loading-dot" /><span className="loading-dot" /><span className="loading-dot" /></div>
        <p className="text-muted">Förbereder ditt rum...</p>
      </div>}
      {view?.phase === 'lobby' && <><Lobby participants={view.participants} gameId={id} quizName={view.quizName} defaultJoinUrl={view.joinUrl} onStart={() => act('start')} onCancel={cancelQuiz} cancelling={cancelling} /><div className="container-game pb-16"><TeamSetup view={view} onTeam={teamAct} /></div></>}
      {view?.phase === 'quiz' && <Quiz view={{ ...view, serverNow: now }} onAction={act} />}
      {view?.phase === 'result' && <Results view={view} onReturnHome={returnHome} closing={closing} />}
      {view?.phase === 'expired' && <div className="container-game flex min-h-[72vh] items-center justify-center pb-16">
        <section className="glass w-full max-w-xl px-7 py-12 text-center animate-in sm:px-12" role="status">
          <p className="eyebrow">          Rummet är stängt</p>
                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Quizet stängdes efter en timme</h1>
                    <p className="text-muted mt-4">Starta ett nytt rum från Hem för att fortsätta spela.</p>
          <Link href="/host/dashboard" onClick={() => localStorage.removeItem(`host:${id}`)} className="btn-primary mt-8 inline-flex">Tillbaka till Hem</Link>
        </section>
      </div>}
    </div>
  </main>
}
