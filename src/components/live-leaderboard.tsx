import type { LeaderboardEntry } from '@/types/game'

export function LiveLeaderboard({ entries, myId, total }: { entries: LeaderboardEntry[]; myId?: string | null; total?: number }) {
  if (!entries.length) return null
  return <section className="glass-soft p-5 text-left animate-in sm:p-6" aria-label="Topplista">
    <div className="flex items-baseline justify-between gap-2">
      <p className="eyebrow">Topplista</p>
      {total !== undefined && <span className="text-muted text-xs">{total} spelare</span>}
    </div>
    <ol className="mt-4 space-y-2">
      {entries.map((entry, index) => {
        const gap = index > 0 && entry.rank - entries[index - 1].rank > 1
        return <li key={entry.id} className={`leaderboard-row flex items-center gap-3 rounded-xl border p-3 ${entry.id === myId ? 'border-white/60' : 'border-white/10'} ${entry.rank === 1 ? 'leaderboard-first' : ''} ${gap ? 'mt-4' : ''}`}>
          <span className="rank-badge">{String(entry.rank).padStart(2, '0')}</span>
          <span className="min-w-0 flex-1 truncate font-bold">{entry.nickname}{entry.id === myId && <span className="text-muted font-medium"> (du)</span>}</span>
          <strong className="tabular-nums text-[#ffe0a6]">{entry.totalScore} <span className="text-muted text-xs font-medium">p</span></strong>
        </li>
      })}
    </ol>
  </section>
}
