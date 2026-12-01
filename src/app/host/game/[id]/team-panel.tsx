import type { HostGameView } from '@/types/game'

export function TeamPanel({ view }: { view: HostGameView }) {
  const info = view.teamInfo
  if (!info) return null
  const connected = new Set(view.connectedIds)
  const answers = new Map(view.answers.map((answer) => [answer.participantId, answer]))
  const correct = new Set(view.question?.choices.filter((choice) => choice.is_correct).map((choice) => choice.id))
  const standings = new Map(info.standings.map((team) => [team.id, team]))
  return <section className="glass-soft p-5 sm:p-6" aria-label="Lagöversikt">
    <p className="eyebrow">Lagöversikt</p>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      {info.teams.map((team) => {
        const members = view.participants.filter((participant) => participant.teamId === team.id)
        const answered = members.filter((member) => answers.has(member.id)).length
        return <div key={team.id} className="rounded-xl border border-white/10 p-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: team.color }} aria-hidden="true" />
            <strong className="min-w-0 flex-1 truncate">{team.name}</strong>
            <span className="text-muted text-xs">{team.connectedCount}/{team.memberCount} anslutna · {answered} svar</span>
          </div>
          {standings.get(team.id) && view.isAnswerRevealed && <p className="mt-1 text-xs text-[#ffe0a6]">Snitt {standings.get(team.id)!.averageScore} p · Totalt {standings.get(team.id)!.totalScore} p</p>}
          <ul className="mt-3 space-y-1 text-sm">
            {members.map((member) => {
              const answer = answers.get(member.id)
              return <li key={member.id} className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${connected.has(member.id) ? 'bg-emerald-400' : 'bg-slate-500'}`} title={connected.has(member.id) ? 'Ansluten' : 'Frånkopplad'} />
                <span className="min-w-0 flex-1 truncate">{member.nickname}</span>
                <span className="text-muted text-xs">{!answer ? '–' : view.isAnswerRevealed ? `${correct.has(answer.choiceId) ? '✓' : '×'} ${answer.score} p` : 'svarat'}</span>
              </li>
            })}
          </ul>
        </div>
      })}
    </div>
  </section>
}
