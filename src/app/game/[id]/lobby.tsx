import { FormEvent, useState } from 'react'
import { ArrowIcon, SparkIcon } from '@/components/ui'
import type { TeamInfo } from '@/types/game'

export default function Lobby({ gameId, onRegistered, teamInfo }: {
  gameId: string
  teamInfo?: TeamInfo | null
  onRegistered: (player: { id: string; token: string; nickname: string }) => void
}) {
  const [nickname, setNickname] = useState('')
  const [teamId, setTeamId] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSending(true)
    try {
      const response = await fetch(`/api/games/${gameId}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'join', nickname, teamId: teamId || undefined }),
      })
      const player = await response.json()
      if (!response.ok) throw new Error(player.error)
      onRegistered(player)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Kunde inte gå med i spelet')
      setSending(false)
    }
  }

  return <div className="container-game flex min-h-[75vh] items-center justify-center pb-16">
    <div className="w-full max-w-md animate-in">
      <div className="mb-7 text-center">
        <p className="eyebrow flex items-center justify-center gap-2"><SparkIcon className="h-4 w-4" />         Ditt spel väntar</p>
               <h1 className="mt-3 text-4xl font-extrabold tracking-[-.055em] sm:text-5xl">Gå med i <span className="gradient-text">sessionen.</span></h1>
               <p className="text-muted mt-3">Välj ett namn för att komma in i rummet.</p>
      </div>
      <form onSubmit={submit} className="glass p-7 sm:p-9">
        <div className="glass-soft mb-7 flex items-center justify-between px-4 py-3 text-sm"><span className="text-muted">Rumskod</span><span className="font-mono font-bold tracking-widest text-[#cbbdff]">{gameId.slice(0, 8).toUpperCase()}</span></div>
        <label htmlFor="nickname" className="label">Ditt smeknamn</label>
        <input id="nickname" className="field text-lg" type="text" value={nickname}
          onChange={(event) => setNickname(event.target.value)} placeholder="Vad ska vi kalla dig?" maxLength={20} required autoComplete="nickname" />
        <p className="text-muted mt-2 text-xs">Upp till 20 tecken. Gör det till ditt eget.</p>
        {teamInfo?.assignment === 'self' && <fieldset className="mt-6"><legend className="label">Välj lag</legend>
          <div className="flex flex-wrap gap-2">{teamInfo.teams.map((team) => <button key={team.id} type="button" className={teamId === team.id ? 'btn-primary' : 'btn-secondary'} onClick={() => setTeamId(team.id)}>
            <span className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: team.color }} />{team.name}
          </button>)}</div></fieldset>}
        {teamInfo && teamInfo.assignment !== 'self' && <p className="text-muted mt-4 text-sm">{teamInfo.assignment === 'auto' ? 'Du placeras automatiskt i ett lag.' : 'Värden placerar dig i ett lag.'}</p>}
        {error && <p role="alert" className="notice mt-5 text-sm">{error}</p>}
        <button disabled={sending} className="btn-primary btn-success mt-7 w-full py-4">{sending ? 'Går med i rummet...' : 'Gå med i spelet'} <ArrowIcon /></button>
      </form>
      <p className="text-muted mt-5 text-center text-xs">Värden startar när alla är här.</p>
    </div>
  </div>
}
