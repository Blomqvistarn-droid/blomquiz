import { useState } from 'react'
import type { HostGameView, TeamAssignment } from '@/types/game'

const modes: { value: TeamAssignment; label: string }[] = [
  { value: 'self', label: 'Spelarna väljer själva' },
  { value: 'host', label: 'Jag placerar spelarna' },
  { value: 'auto', label: 'Automatiskt, jämn fördelning' },
]

export function TeamSetup({ view, onTeam }: { view: HostGameView; onTeam: (body: Record<string, unknown>) => void }) {
  const [name, setName] = useState('')
  const [count, setCount] = useState('3')
  const info = view.teamInfo
  return <section className="glass mt-5 p-6 sm:p-8" aria-labelledby="team-title">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="eyebrow">Lagläge</p><h2 id="team-title" className="mt-2 text-2xl font-bold">Spela i lag</h2></div>
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" checked={view.teamMode} onChange={(event) => onTeam({ action: 'teamMode', enabled: event.target.checked })} /> Aktivera lag
      </label>
    </div>
    {!info && <p className="text-muted mt-3 text-sm">Av: alla spelar individuellt. Lagpoäng är medelpoängen per spelare.</p>}
    {info && <div className="mt-6 space-y-6">
      <div>
        <p className="label">Hur hamnar spelare i lag?</p>
        <div className="flex flex-wrap gap-2">
          {modes.map((mode) => <button key={mode.value} type="button" className={info.assignment === mode.value ? 'btn-primary' : 'btn-secondary'} onClick={() => onTeam({ action: 'teamAssignment', mode: mode.value })}>{mode.label}</button>)}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); onTeam({ action: 'addTeam', name }); setName('') }}>
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} maxLength={24} placeholder="Lagnamn (tomt = automatiskt)" aria-label="Lagnamn" />
          <button className="btn-secondary whitespace-nowrap">Lägg till lag</button>
        </form>
        <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); onTeam({ action: 'autoTeams', count: Number(count) }) }}>
          <input className="field" type="number" min={2} max={10} value={count} onChange={(event) => setCount(event.target.value)} aria-label="Antal lag" />
          <button className="btn-secondary whitespace-nowrap">Skapa antal lag</button>
        </form>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {info.teams.map((team) => {
          const members = view.participants.filter((participant) => participant.teamId === team.id)
          return <div key={team.id} className="rounded-xl border border-white/10 p-4">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: team.color }} aria-hidden="true" />
              <strong className="min-w-0 flex-1 truncate">{team.name}</strong>
              <span className="text-muted text-xs">{members.length} spelare</span>
              <button type="button" className="text-xs underline" onClick={() => onTeam({ action: 'removeTeam', teamId: team.id })} disabled={info.teams.length <= 2}>Ta bort</button>
            </div>
            <p className="text-muted mt-2 text-sm">{members.map((member) => member.nickname).join(', ') || 'Inga spelare än'}</p>
          </div>
        })}
      </div>
      {view.participants.length > 0 && <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="label mb-0">Spelare</p>
          <button type="button" className="btn-secondary" onClick={() => onTeam({ action: 'balanceTeams' })}>Fördela slumpmässigt och jämnt</button>
        </div>
        <ul className="space-y-2">
          {view.participants.map((participant) => <li key={participant.id} className="flex items-center gap-3">
            <span className="min-w-0 flex-1 truncate">{participant.nickname}</span>
            <select className="field max-w-52 py-1" value={participant.teamId ?? ''} aria-label={`Lag för ${participant.nickname}`}
              onChange={(event) => onTeam({ action: 'assignPlayer', playerId: participant.id, teamId: event.target.value || null })}>
              <option value="">Inget lag</option>
              {info.teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
          </li>)}
        </ul>
      </div>}
      <p className="text-muted text-xs">Spelare utan lag placeras jämnt när quizet startar. Lag utan spelare tas bort.</p>
    </div>}
  </section>
}
