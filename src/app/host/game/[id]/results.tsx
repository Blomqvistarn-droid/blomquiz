import { useEffect, useState } from 'react'
import { StatPill } from '@/components/ui'
import type { HostGameView } from '@/types/game'
import { TeamStandings } from '@/components/team-standings'

const AUTO_REVEAL_MS = 2500
const confettiColors = ['#ffd078', '#f174ad', '#a58bff', '#6cf2a0', '#7fe3f2']

let audioContext: AudioContext | null = null

// Created inside a click handler so the browser allows playback later during auto-reveal.
function prepareAudio() {
  audioContext ??= new AudioContext()
  if (audioContext.state === 'suspended') void audioContext.resume()
}

function playCelebration() {
  const context = audioContext
  if (!context) return
  const now = context.currentTime
  const master = context.createGain()
  master.gain.value = 0.7
  master.connect(context.destination)

  const fanfare = [523.25, 659.25, 783.99, 1046.5]
  fanfare.forEach((frequency, index) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const start = now + index * 0.13
    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.25, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, start + (index === fanfare.length - 1 ? 1.1 : 0.3))
    oscillator.connect(gain).connect(master)
    oscillator.start(start)
    oscillator.stop(start + 1.2)
  })

  const noise = context.createBuffer(1, context.sampleRate * 0.12, context.sampleRate)
  const samples = noise.getChannelData(0)
  for (let index = 0; index < samples.length; index += 1) samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length)
  const duration = 5
  for (let clap = 0; clap < 170; clap += 1) {
    const progress = clap / 170
    const start = now + 0.5 + Math.random() * duration
    const volume = 0.5 * Math.sin(Math.PI * Math.min(1, (start - now - 0.5) / duration)) ** 0.6
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const gain = context.createGain()
    source.buffer = noise
    source.playbackRate.value = 0.8 + Math.random() * 0.8
    filter.type = 'bandpass'
    filter.frequency.value = 1200 + Math.random() * 2800
    gain.gain.value = volume * (0.4 + Math.random() * 0.6) * (1 - progress * 0.2)
    source.connect(filter).connect(gain).connect(master)
    source.start(start)
  }
}

function CountUp({ value, durationMs = 1100 }: { value: number; durationMs?: number }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, (now - start) / durationMs)
      setShown(Math.round(value * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [value, durationMs])
  return <>{shown}</>
}

function Confetti() {
  return <div className="confetti" aria-hidden="true">
    {Array.from({ length: 42 }, (_, index) => <span key={index} style={{
      left: `${(index * 37) % 100}%`,
      background: confettiColors[index % confettiColors.length],
      animationDelay: `${(index % 7) * 0.18}s`,
      animationDuration: `${2.6 + (index % 5) * 0.4}s`,
    }} />)}
  </div>
}

const plotHeight = 170

function CorrectAnswersHistogram({ distribution }: { distribution: number[] }) {
  const highestFrequency = distribution.reduce((highest, frequency) => Math.max(highest, frequency), 1)
  const tickStep = highestFrequency <= 5 ? 1 : Math.ceil(highestFrequency / 4)
  const axisMax = Math.ceil(highestFrequency / tickStep) * tickStep
  const ticks = Array.from({ length: axisMax / tickStep + 1 }, (_, index) => index * tickStep)
  const columns = `repeat(${distribution.length}, minmax(0, 1fr))`
  const chartDescription = distribution.map((frequency, correct) =>
    `${correct} rätt: ${frequency} ${frequency === 1 ? 'person' : 'personer'}`).join('; ')

  return <section className="glass mt-10 p-6 sm:p-8 animate-in" aria-labelledby="correct-distribution-title">
    <p className="eyebrow">    Klassens resultat</p>
        <h2 id="correct-distribution-title" className="mt-2 text-2xl font-bold">Fördelning av rätta svar</h2>
        <p className="text-muted mt-2 text-sm">Hur många som svarade rätt på varje antal frågor.</p>
        <p className="text-muted mt-7 text-xs font-semibold uppercase tracking-wider">Antal personer</p>
    <div className="histogram-chart mt-3" role="group" aria-label={chartDescription}>
      <div className="histogram-y-axis" aria-hidden="true">
        {ticks.map((tick) => <span key={tick} style={{ bottom: `${tick / axisMax * plotHeight}px` }}>{tick}</span>)}
      </div>
      <div className="histogram-scroll">
        <div style={{ minWidth: `${Math.max(280, distribution.length * 50)}px` }}>
          <div className="histogram-plot">
            {ticks.map((tick) => <span key={tick} className="histogram-gridline" aria-hidden="true" style={{ bottom: `${tick / axisMax * plotHeight}px` }} />)}
            <div className="histogram-columns" style={{ gridTemplateColumns: columns }}>
              {distribution.map((frequency, correct) => {
                const height = frequency / axisMax * plotHeight
                const countInside = height >= 32
                return <div className="histogram-column" key={correct} tabIndex={0} role="img" aria-label={`${correct} rätt: ${frequency} ${frequency === 1 ? 'person' : 'personer'}`}>
                  {frequency > 0 && <span className="histogram-bar" aria-hidden="true" style={{ height: `${height}px` }} />}
                  <strong className={`histogram-frequency ${countInside ? 'is-inside' : ''}`} aria-hidden="true" style={{ bottom: `${countInside ? height - 27 : height + 7}px` }}>{frequency}</strong>
                  <span className="histogram-tooltip" aria-hidden="true" style={{ bottom: `${countInside ? height + 8 : height + 27}px` }}>{frequency} {frequency === 1 ? 'person' : 'personer'}</span>
                </div>
              })}
            </div>
          </div>
          <div className="histogram-x-ticks" aria-hidden="true" style={{ gridTemplateColumns: columns }}>
            {distribution.map((_, correct) => <span key={correct}>{correct}</span>)}
          </div>
        </div>
      </div>
    </div>
    <p className="text-muted mt-3 text-center text-xs font-semibold uppercase tracking-wider">Frågor med rätt svar</p>
  </section>
}

export default function Results({ view, onReturnHome, closing }: { view: HostGameView; onReturnHome: () => void; closing: boolean }) {
  const hidden = view.leaderboardVisibility === 'hide'
  const winner = view.results[0]
  const total = view.results.length
  const canReveal = !hidden && total > 0
  const [shown, setShown] = useState(0)
  const [auto, setAuto] = useState(false)
  const finished = !canReveal || shown >= total
  const revealNext = () => { prepareAudio(); setShown((count) => Math.min(total, count + 1)) }
  useEffect(() => {
    if (canReveal && shown === total) playCelebration()
  }, [canReveal, shown, total])
  useEffect(() => {
    if (!auto || finished) return
    const timer = setTimeout(revealNext, AUTO_REVEAL_MS)
    return () => clearTimeout(timer)
  }, [auto, finished, shown])
  const showLeaderboard = !hidden && view.leaderboardVisibility !== 'top1'
  const leaderboardLabel = view.leaderboardVisibility === 'top3' ?   'Topp 3'
      : view.leaderboardVisibility === 'top10' ? 'Topp 10' : 'Resultattavla'
  const firstVisible = canReveal ? total - shown : 0
  const visibleResults = view.results.slice(firstVisible)
  const nextPlace = total - shown

  return <div className="container-game pb-20">
    <section className="glass relative overflow-hidden px-6 py-10 text-center sm:px-10 sm:py-14 animate-in">
      <div className="hero-aura" aria-hidden="true" />
      <div className="relative z-10">
        {!hidden && <StatPill accent="amber">✦         &nbsp; Spelet är slut</StatPill>}
        <h1 className="mt-5 text-4xl font-extrabold tracking-[-.055em] sm:text-6xl">
                  {hidden ? <>Tack för att ni <span className="gradient-text">spelade.</span></> : <>Sessionen är <span className="gradient-text">slut.</span></>}
        </h1>
        {!hidden && <>
          <p className="text-muted mt-4">{view.quizName} · {view.questionCount} frågor spelade</p>
          {winner && finished && <div className="winner-card glass-soft animate-in mx-auto mt-9 max-w-md px-6 py-7">
            <div className="winner-crown" aria-hidden="true">✦</div>
            <p className="eyebrow mt-3">Bäst resultat</p>
            <p className="mt-2 text-3xl font-extrabold">{winner.nickname}</p>
            <p className="mt-1 text-lg text-[#ffe0a6]"><CountUp value={winner.totalScore} /> poäng <span className="text-muted">· {winner.correctCount}/{view.questionCount} rätt</span></p>
          </div>}
          {winner && !finished && <div className="glass-soft mx-auto mt-9 max-w-md px-6 py-7">
            <p className="eyebrow">{shown === 0 ? 'Redo?' : `Nästa: plats ${nextPlace}`}</p>
            <p className="mt-2 text-3xl font-extrabold">{shown === 0 ? 'Och vinnaren är…' : '…vem hamnar högst upp?'}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button className="btn-primary min-w-48" type="button" onClick={revealNext}>{shown === 0 ? `Börja avslöja från plats ${total}` : `Avslöja plats ${nextPlace}`}</button>
              <button className="btn-secondary" type="button"               onClick={() => { prepareAudio(); setAuto((on) => !on) }}>{auto ? 'Pausa automatiskt' : 'Automatiskt'}</button>
                            <button className="btn-secondary" type="button" onClick={() => { prepareAudio(); setShown(total) }}>Visa allt</button>
            </div>
          </div>}
          {finished && winner && <Confetti />}
          {!winner && <p className="text-muted mt-8">Inga deltagare gick med i det här spelet.</p>}
        </>}
        <button className="btn-primary btn-success mt-8 min-w-48" type="button" onClick={onReturnHome} disabled={closing}>
          {closing ? 'Stänger sessionen...' : 'Tillbaka till Hem'}
        </button>
      </div>
    </section>
    {view.teamInfo && !hidden && finished && <div className="mt-10"><TeamStandings standings={view.teamInfo.standings} title="Slutlig lagställning" /></div>}
    {showLeaderboard && shown > 0 && <section className="mt-10" aria-labelledby="leaderboard-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">De slutliga placeringarna</p><h2 id="leaderboard-title" className="mt-2 text-2xl font-bold">{leaderboardLabel}</h2></div>
        <StatPill accent="cyan">{view.leaderboardVisibility === 'all' ? `${view.participants.length} deltagare` : `Visar ${view.results.length} av ${view.participants.length}`}</StatPill>
      </div>
      {view.results.length ? <ol className="space-y-3">
        {visibleResults.map((result, offset) => { const index = firstVisible + offset; return <li key={result.id} className={`glass-soft leaderboard-row animate-in flex items-center gap-4 p-4 sm:p-5 ${index === 0 ? 'leaderboard-first' : ''}`}>
            <span className="rank-badge">{String(index + 1).padStart(2, '0')}</span>
            <span className="min-w-0 flex-1 truncate text-base font-bold sm:text-lg">{result.nickname}</span>
            <span className="flex shrink-0 flex-wrap items-baseline justify-end gap-x-4 gap-y-1 text-right">
              <span className="text-sm font-semibold text-[#a5ecf6]">{result.correctCount}/              {view.questionCount} rätt</span>
                            <strong className="font-extrabold tabular-nums text-[#cbbdff]"><CountUp value={result.totalScore} /> <span className="text-muted text-xs font-medium">p</span></strong>
            </span>
          </li>
        })}
      </ol> : <div className="glass p-8 text-center text-muted">Inga deltagare gick med i det här spelet.</div>}
    </section>}
    {finished && view.showDistribution && view.correctDistribution.some((frequency) => frequency > 0) && <CorrectAnswersHistogram distribution={view.correctDistribution} />}
  </div>
}
