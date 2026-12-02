'use client'

import { use, useEffect, useState } from 'react'
import { Brand, StatPill } from '@/components/ui'
import CloseParticipantWindow from '@/components/close-participant-window'
import { useGameView } from '@/lib/use-game-view'
import type { PlayerGameView } from '@/types/game'
import Lobby from './lobby'
import Quiz from './quiz'
import { TeamPicker } from './team-picker'
import { TeamStandings } from '@/components/team-standings'

type PlayerCredential = { id: string; token: string; nickname: string }
type PendingChoice = { questionId: string; choiceId: string }

export default function PlayerGame({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [player, setPlayer] = useState<PlayerCredential | null>(null)
  const [pendingChoice, setPendingChoice] = useState<PendingChoice | null>(null)
  const { view, setView, error, setError, now } = useGameView<PlayerGameView>(id, 'player', player?.token, player?.id)

  useEffect(() => {
    const saved = localStorage.getItem(`player:${id}`)
    if (saved) {
      try { setPlayer(JSON.parse(saved)) } catch { localStorage.removeItem(`player:${id}`) }
    }
  }, [id])

  const register = (credential: PlayerCredential) => {
    localStorage.setItem(`player:${id}`, JSON.stringify(credential))
    setPlayer(credential)
  }

  const answer = async (choiceId: string) => {
    if (!player || !view?.question || pendingChoice?.questionId === view.question.id) return
    setPendingChoice({ questionId: view.question.id, choiceId })
    try {
      const response = await fetch(`/api/games/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-player-id': player.id, 'x-player-token': player.token },
        body: JSON.stringify({ action: 'answer', choiceId }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setView((current) => current ? { ...current, selectedChoiceId: choiceId } : current)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Kunde inte skicka svaret')
      setPendingChoice(null)
    }
  }

  const selectedChoiceId = view?.selectedChoiceId ?? (pendingChoice && pendingChoice.questionId === view?.question?.id ? pendingChoice.choiceId : null)

  return <main className="app-shell">
    <div className="surface">
      <header className="container-game flex flex-wrap items-center justify-between gap-3 py-5 sm:py-7">
        <Brand />
        <StatPill accent="cyan">Spelarvy <span className="live-dot" /></StatPill>
      </header>
      {error && <div className="container-game"><p role="alert" className="notice mb-5">{error}</p></div>}
      {!view && !error && <div className="container-game glass mt-8 flex min-h-72 flex-col items-center justify-center gap-5 text-center animate-in">
        <div className="flex gap-2"><span className="loading-dot" /><span className="loading-dot" /><span className="loading-dot" /></div>
        <p className="text-muted">Letar efter ditt rum...</p>
      </div>}
      {!player && view?.phase === 'lobby' && <Lobby gameId={id} onRegistered={register} teamInfo={view.teamInfo} />}
      {view?.phase === 'cancelled' && <div className="container-game flex min-h-[72vh] items-center justify-center pb-16">
        <section className="glass w-full max-w-xl px-7 py-12 text-center animate-in sm:px-12" role="status">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[rgba(255,133,137,.2)] text-3xl text-[#ffb4b9]" aria-hidden="true">×</div>
          <p className="eyebrow">          Rummet är stängt</p>
                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Quizet avbröts</h1>
                    <p className="text-muted mt-4">Skanna den nya QR-koden som din värd visar för att gå med i ett annat quiz.</p>
        </section>
      </div>}
      {view?.phase === 'expired' && <div className="container-game flex min-h-[72vh] items-center justify-center pb-16">
        <section className="glass w-full max-w-xl px-7 py-12 text-center animate-in sm:px-12" role="status">
          <p className="eyebrow">          Rummet är stängt</p>
                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Quizet stängdes efter en timme</h1>
                    <p className="text-muted mt-4">Be din värd om en ny länk eller QR-kod för att gå med i ett annat quiz.</p>
          <CloseParticipantWindow />
        </section>
      </div>}
      {!player && view?.phase !== 'lobby' && view?.phase !== 'cancelled' && view?.phase !== 'expired' && view && <div className="container-game glass mt-8 p-9 text-center animate-in"><h1 className="text-2xl font-bold">Spelet har redan startat.</h1><p className="text-muted mt-3">Be värden att ta med dig i nästa.</p></div>}
      {player && view?.phase === 'lobby' && <div className="container-game flex min-h-[72vh] items-center justify-center pb-16">
        <section className="glass w-full max-w-xl px-7 py-12 text-center animate-in sm:px-12">
          <div className="waiting-orbit mx-auto mb-8" aria-hidden="true"><span /></div>
          <p className="eyebrow">          Du är med</p>
                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Välkommen, <span className="gradient-text">{player.nickname}.</span></h1>
                    <p className="text-muted mt-4">Värden startar quizet om en stund. Låt den här skärmen vara öppen.</p>
                    {view.teamInfo && <TeamPicker gameId={id} credential={player} info={view.teamInfo} myTeamId={view.myTeamId} />}
                    <div className="glass-soft mt-8 p-4 text-sm text-[#d6def5]">{view.quizName} <span className="text-muted mx-2">·</span> Väntrum</div>
        </section>
      </div>}
      {player && view?.phase === 'quiz' && view.question && <Quiz view={{ ...view, serverNow: now }} playerId={player.id} selectedChoiceId={selectedChoiceId} onAnswer={answer} />}
      {player && view?.phase === 'result' && <div className="container-game flex min-h-[72vh] items-center justify-center pb-16">
        <section className="glass w-full max-w-xl px-7 py-12 text-center animate-in sm:px-12">
          <div className="winner-crown mx-auto" aria-hidden="true">✦</div>
          <p className="eyebrow mt-7">          Spelet är slut</p>
                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Sessionen är slut, <span className="gradient-text">{player.nickname}.</span></h1>
                    <p className="text-muted mt-4">Tack för att du spelade {view.quizName}.</p>
                    {view.teamInfo && <div className="mt-6"><TeamStandings standings={view.teamInfo.standings} myTeamId={view.myTeamId} title="Slutlig lagställning" /></div>}
                    {view.result && <div className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Dina quizresultat">
            <div className="glass-soft p-4"><strong className="block text-2xl font-extrabold tabular-nums text-[#ffe0a6]">{view.result.totalScore}</strong><span className="text-muted mt-1 block text-sm">Poäng</span></div>
            <div className="glass-soft p-4"><strong className="block text-2xl font-extrabold tabular-nums text-[#6cf2a0]">{view.result.correctCount}/{view.questionCount}</strong><span className="text-muted mt-1 block text-sm">Rätt</span></div>
          </div>}
          <CloseParticipantWindow />
        </section>
      </div>}
    </div>
  </main>
}
