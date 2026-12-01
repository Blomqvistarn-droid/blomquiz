import type { TeamInfo } from '@/types/game'

export function TeamPicker({ gameId, credential, info, myTeamId }: {
  gameId: string
  credential: { id: string; token: string }
  info: TeamInfo
  myTeamId: string | null
}) {
  const mine = info.teams.find((team) => team.id === myTeamId)
  const choose = (teamId: string) => fetch(`/api/games/${gameId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-player-id': credential.id, 'x-player-token': credential.token },
    body: JSON.stringify({ action: 'selectTeam', teamId }),
  })
  return <div className="glass-soft mt-6 p-4 text-left">
    <p className="eyebrow">Ditt lag</p>
    <p className="mt-2 text-lg font-bold">{mine ? <><span className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: mine.color }} />{mine.name}</> : 'Väntar på att värden placerar dig'}</p>
    {info.assignment === 'self' && <div className="mt-3 flex flex-wrap gap-2">
      {info.teams.map((team) => <button key={team.id} type="button" className={team.id === myTeamId ? 'btn-primary' : 'btn-secondary'} onClick={() => choose(team.id)}>
        <span className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: team.color }} />{team.name} ({team.memberCount})
      </button>)}
    </div>}
  </div>
}
