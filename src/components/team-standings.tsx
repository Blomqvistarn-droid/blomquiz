import type { TeamStanding } from '@/types/game'

export function TeamStandings({ standings, myTeamId, title = 'Lagställning' }: { standings: TeamStanding[]; myTeamId?: string | null; title?: string }) {
  if (!standings.length) return null
  const best = Math.max(1, ...standings.map((team) => team.averageScore))
  return <section className="glass-soft p-5 text-left animate-in sm:p-6" aria-label={title}>
    <p className="eyebrow">{title}</p>
    <p className="text-muted mt-1 text-xs">Medelpoäng per spelare i laget.</p>
    <ol className="mt-4 space-y-3">
      {standings.map((team) => <li key={team.id} className={`rounded-xl border p-3 ${team.id === myTeamId ? 'border-white/60' : 'border-white/10'}`}>
        <div className="flex items-center gap-3">
          <span className="rank-badge">{String(team.rank).padStart(2, '0')}</span>
          <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: team.color }} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate font-bold">{team.name}{team.id === myTeamId && <span className="text-muted font-medium"> (ditt lag)</span>}</span>
          <strong className="tabular-nums text-[#ffe0a6]">{team.averageScore} <span className="text-muted text-xs font-medium">p</span></strong>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: `${team.averageScore / best * 100}%`, background: team.color }} /></div>
        <p className="text-muted mt-1 text-xs">{team.memberCount} {team.memberCount === 1 ? 'spelare' : 'spelare'} · {team.averageCorrect} rätt i snitt</p>
      </li>)}
    </ol>
  </section>
}
