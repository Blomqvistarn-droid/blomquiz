import { CountdownBar } from '@/components/countdown'
import { ProgressBar, StatPill } from '@/components/ui'
import type { PlayerGameView } from '@/types/game'
import { TeamStandings } from '@/components/team-standings'
import { LiveLeaderboard } from '@/components/live-leaderboard'

const symbols = ['◆', '●', '▲', '■']

export default function Quiz({ view, playerId, selectedChoiceId, onAnswer }: {
  view: PlayerGameView
  playerId: string
  selectedChoiceId: string | null
  onAnswer: (choiceId: string) => void
}) {
  const question = view.question!
  const elapsed = view.serverNow - (view.questionStartedAt ?? view.serverNow)
  const choicesVisible = elapsed >= view.choiceRevealMs || view.isAnswerRevealed
  const secondsLeft = Math.max(0, Math.ceil((view.choiceRevealMs + view.answerTimeMs - elapsed) / 1000))
  const selected = question.choices.find((choice) => choice.id === selectedChoiceId)
  const selectedIsCorrect = Boolean(selected && 'is_correct' in selected && selected.is_correct)
  const questionPercent = (view.questionIndex + 1) / view.questionCount * 100

  return <div className="container-game max-w-3xl pb-16" key={question.id}>
    <div className="mb-6 animate-in">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><p className="eyebrow">{view.quizName}</p><h1 className="mt-2 text-xl font-bold">Fråga {view.questionIndex + 1} <span className="text-muted font-medium">/ {view.questionCount}</span></h1></div>
        <StatPill accent={view.isAnswerRevealed ? 'mint' : secondsLeft <= 5 ? 'amber' : 'cyan'}>{view.isAnswerRevealed ? 'Svaret visas' : `${secondsLeft} s kvar`}</StatPill>
      </div>
      <ProgressBar value={questionPercent} />
    </div>

    <section className="glass px-6 py-8 animate-in sm:px-9 sm:py-10" aria-labelledby="question-title">
      <span className="eyebrow">{view.isAnswerRevealed ? 'Granska svaret' : 'Välj ett svar'}</span>
      <h2 id="question-title" className="mt-4 text-3xl font-bold leading-snug tracking-tight sm:text-[2.5rem]">{question.body}</h2>{question.image && <img src={question.image} alt="" className="mt-6 max-h-72 w-full rounded-xl object-contain" />}{question.audio && <audio src={question.audio} controls preload="auto" className="mt-6 w-full" />}
      <div className="mt-7 flex items-center gap-3"><span className="text-muted whitespace-nowrap text-xs font-semibold">{view.isAnswerRevealed ? 'Svaret visas' : 'Tid kvar'}</span><CountdownBar key={question.id} elapsedMs={elapsed} durationMs={view.choiceRevealMs + view.answerTimeMs} paused={view.isAnswerRevealed} /></div>
    </section>

    {!choicesVisible && !view.isAnswerRevealed && <div className="glass-soft mt-5 flex min-h-44 flex-col items-center justify-center text-center animate-in">
      <div className="flex gap-2 mb-4"><span className="loading-dot" /><span className="loading-dot" /><span className="loading-dot" /></div>
      <p className="font-semibold">Läs frågan</p><p className="text-muted mt-1 text-sm">Svarsalternativen visas om en stund.</p>
    </div>}

    {choicesVisible && !view.isAnswerRevealed && !selectedChoiceId && <div className="mt-5 grid gap-3 sm:grid-cols-2">
      {question.choices.map((choice, index) =>
        <button key={choice.id} className={`choice-card choice-${index} animate-in`} style={{ animationDelay: `${index * 80}ms` }} onClick={() => onAnswer(choice.id)}>
          <span className="choice-symbol" aria-hidden="true">{symbols[index]}</span>
          <span className="text-lg font-semibold sm:text-xl">{choice.body}</span>
        </button>
      )}
    </div>}

    {!view.isAnswerRevealed && selectedChoiceId && <div className="glass mt-5 p-6 text-center animate-in sm:p-8">
      <div className="mx-auto mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-[rgba(165,139,255,.18)] text-2xl text-[#cbbdff]">✓</div>
      <h3 className="text-xl font-bold">      Svaret är låst</h3>
            <p className="text-muted mt-2">Du valde <strong className="text-white">{selected?.body}</strong>. Väntar på att svaret visas...</p>
    </div>}

    {view.isAnswerRevealed && <>
      <div className="mt-5 grid gap-3 sm:grid-cols-2" role="group" aria-label="Visade svarsalternativ">
        {question.choices.map((choice, index) => {
          const isCorrect = 'is_correct' in choice && choice.is_correct
          const isSelectedWrong = choice.id === selectedChoiceId && !isCorrect
          return <div key={choice.id} className={`choice-card choice-${index} animate-in ${isCorrect ? 'choice-correct' : isSelectedWrong ? 'choice-incorrect' : 'choice-dim'}`} style={{ animationDelay: `${index * 80}ms` }}>
              <span className="choice-symbol" aria-hidden="true">{symbols[index]}</span>
              <span className="min-w-0 flex-1 text-lg font-semibold sm:text-xl">{choice.body}</span>
              {(isCorrect || isSelectedWrong) && <span className="ml-auto text-xl font-extrabold" role="img" aria-label={isCorrect ? 'Rätt svar' : 'Ditt felaktiga svar'}>{isCorrect ? '✓' : '×'}</span>}
            </div>
        })}
      </div>
      <div className={`answer-feedback mt-5 animate-in ${selectedIsCorrect ? 'answer-feedback-correct' : selectedChoiceId ? 'answer-feedback-incorrect' : 'answer-feedback-timeout'}`} role="status">
        <span className="answer-feedback-icon" aria-hidden="true">{selectedIsCorrect ? '✓' : selectedChoiceId ? '×' : '–'}</span>
        <div><strong className="block text-lg">{selectedIsCorrect ? 'Rätt' : selectedChoiceId ? 'Fel' : 'Tiden är slut'}</strong><p className="mt-1 text-sm font-medium opacity-80">Värden går snart vidare till nästa fråga.</p></div>
      </div>
      {view.teamInfo && view.teamInfo.standings.length > 0 && <div className="mt-5"><TeamStandings standings={view.teamInfo.standings} myTeamId={view.myTeamId} /></div>}
      {view.leaderboard.length > 0 && <div className="mt-5"><LiveLeaderboard entries={view.leaderboard} myId={playerId} total={view.playerCount} /></div>}
    </>}
  </div>
}
