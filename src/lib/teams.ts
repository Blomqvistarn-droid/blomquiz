import 'server-only'
import { randomInt } from 'node:crypto'
import type { StoredGame } from '@/lib/game-store'
import type { Team, TeamAssignment, TeamStanding, TeamSummary } from '@/types/game'

export const MAX_TEAMS = 10
const MAX_TEAM_NAME = 24

const TEAM_PRESETS: { name: string; color: string }[] = [
  { name: 'Röda laget', color: '#ff5d6c' },
  { name: 'Blå laget', color: '#4d9bff' },
  { name: 'Gröna laget', color: '#3ddc84' },
  { name: 'Gula laget', color: '#ffd23f' },
  { name: 'Lila laget', color: '#a66bff' },
  { name: 'Orangea laget', color: '#ff9a3d' },
  { name: 'Rosa laget', color: '#ff7ac8' },
  { name: 'Turkosa laget', color: '#2fd6d0' },
  { name: 'Bruna laget', color: '#c08457' },
  { name: 'Grå laget', color: '#9aa5b8' },
]

export const TEAM_ASSIGNMENTS: TeamAssignment[] = ['self', 'host', 'auto']

function memberCounts(game: StoredGame) {
  const counts = new Map(game.teams.map((team) => [team.id, 0]))
  for (const player of game.players) {
    if (player.teamId && counts.has(player.teamId)) counts.set(player.teamId, counts.get(player.teamId)! + 1)
  }
  return counts
}

function smallestTeamId(game: StoredGame) {
  const counts = memberCounts(game)
  let best: string | null = null
  for (const team of game.teams) {
    if (best === null || counts.get(team.id)! < counts.get(best)!) best = team.id
  }
  return best
}

function nextPreset(game: StoredGame) {
  const usedNames = new Set(game.teams.map((team) => team.name.toLowerCase()))
  const usedColors = new Set(game.teams.map((team) => team.color))
  return TEAM_PRESETS.find((preset) => !usedColors.has(preset.color) && !usedNames.has(preset.name.toLowerCase())) ?? TEAM_PRESETS[game.teams.length % TEAM_PRESETS.length]
}

function createTeam(game: StoredGame, requestedName?: unknown) {
  if (game.teams.length >= MAX_TEAMS) throw new Error(`Du kan skapa högst ${MAX_TEAMS} lag`)
  const preset = nextPreset(game)
  const name = typeof requestedName === 'string' && requestedName.trim() ? requestedName.trim() : preset.name
  if (name.length > MAX_TEAM_NAME) throw new Error(`Lagnamnet får vara högst ${MAX_TEAM_NAME} tecken`)
  if (game.teams.some((team) => team.name.toLowerCase() === name.toLowerCase())) throw new Error('Det lagnamnet används redan')
  const team: Team = { id: `t${randomInt(1_000_000)}-${game.teams.length}`, name, color: preset.color }
  game.teams.push(team)
  return team
}

function assignUnassigned(game: StoredGame) {
  if (!game.teams.length) return
  for (const player of game.players) {
    if (!player.teamId || !game.teams.some((team) => team.id === player.teamId)) player.teamId = smallestTeamId(game)
  }
}

function shuffleBalance(game: StoredGame) {
  if (!game.teams.length) return
  const players = [...game.players]
  for (let index = players.length - 1; index > 0; index -= 1) {
    const other = randomInt(index + 1)
    const selected = players[index]
    players[index] = players[other]
    players[other] = selected
  }
  players.forEach((player, index) => { player.teamId = game.teams[index % game.teams.length].id })
}

export function teamForJoin(game: StoredGame, requestedTeamId: unknown) {
  if (!game.teamMode) return null
  if (game.teamAssignment === 'self') {
    if (typeof requestedTeamId !== 'string' || !game.teams.some((team) => team.id === requestedTeamId)) throw new Error('Välj ett lag för att gå med')
    return requestedTeamId
  }
  return game.teamAssignment === 'auto' ? smallestTeamId(game) : null
}

export function applyTeamAction(game: StoredGame, body: Record<string, unknown>, player?: { id: string }) {
  const action = body.action
  if (action === 'selectTeam') {
    if (!game.teamMode || game.teamAssignment !== 'self') throw new Error('Värden väljer lag i det här spelet')
    const selected = game.players.find((item) => item.id === player?.id)
    if (!selected || typeof body.teamId !== 'string' || !game.teams.some((team) => team.id === body.teamId)) throw new Error('Ogiltigt lag')
    selected.teamId = body.teamId
    return
  }
  if (action === 'teamMode') {
    game.teamMode = body.enabled === true
    if (game.teamMode) {
      while (game.teams.length < 2) createTeam(game)
      if (game.teamAssignment === 'auto') shuffleBalance(game)
    } else {
      game.teams = []
      for (const item of game.players) item.teamId = null
    }
    return
  }
  if (!game.teamMode) throw new Error('Slå på lagläget först')
  if (action === 'teamAssignment') {
    if (!TEAM_ASSIGNMENTS.includes(body.mode as TeamAssignment)) throw new Error('Ogiltigt sätt att fördela lag')
    game.teamAssignment = body.mode as TeamAssignment
    if (game.teamAssignment === 'auto') assignUnassigned(game)
    return
  }
  if (action === 'addTeam') {
    createTeam(game, body.name)
    if (game.teamAssignment === 'auto') shuffleBalance(game)
    return
  }
  if (action === 'autoTeams') {
    const count = body.count
    if (!Number.isInteger(count) || (count as number) < 2 || (count as number) > MAX_TEAMS) throw new Error(`Antal lag måste vara ett heltal från 2 till ${MAX_TEAMS}`)
    game.teams = []
    for (const item of game.players) item.teamId = null
    for (let index = 0; index < (count as number); index += 1) createTeam(game)
    if (game.teamAssignment === 'auto') shuffleBalance(game)
    return
  }
  if (action === 'removeTeam') {
    if (game.teams.length <= 2) throw new Error('Det måste finnas minst två lag')
    if (!game.teams.some((team) => team.id === body.teamId)) throw new Error('Laget hittades inte')
    game.teams = game.teams.filter((team) => team.id !== body.teamId)
    for (const item of game.players) if (item.teamId === body.teamId) item.teamId = null
    if (game.teamAssignment !== 'host') assignUnassigned(game)
    return
  }
  if (action === 'assignPlayer') {
    const selected = game.players.find((item) => item.id === body.playerId)
    if (!selected) throw new Error('Spelaren hittades inte')
    if (body.teamId !== null && !game.teams.some((team) => team.id === body.teamId)) throw new Error('Laget hittades inte')
    selected.teamId = body.teamId as string | null
    return
  }
  if (action === 'balanceTeams') {
    shuffleBalance(game)
    return
  }
  throw new Error('Ogiltig lagåtgärd')
}

export function prepareTeamsForStart(game: StoredGame) {
  if (!game.teamMode) return
  assignUnassigned(game)
  const counts = memberCounts(game)
  game.teams = game.teams.filter((team) => counts.get(team.id)! > 0)
  if (game.teams.length < 2) throw new Error('Det behövs minst två lag med spelare för att starta')
}

export function teamSummaries(game: StoredGame): TeamSummary[] {
  const counts = memberCounts(game)
  const connected = new Map<string, number>()
  for (const player of game.players) {
    if (player.teamId && (game.connections.get(player.id) ?? 0) > 0) connected.set(player.teamId, (connected.get(player.teamId) ?? 0) + 1)
  }
  return game.teams.map((team) => ({ ...team, memberCount: counts.get(team.id) ?? 0, connectedCount: connected.get(team.id) ?? 0 }))
}

export function teamStandings(game: StoredGame): TeamStanding[] {
  if (!game.teamMode) return []
  const visibleQuestions = game.phase === 'result' ? game.quiz.questions.length
    : game.phase === 'quiz' ? game.questionIndex + (game.isAnswerRevealed ? 1 : 0) : 0
  const visibleIds = new Set(game.quiz.questions.slice(0, visibleQuestions).map((question) => question.id))
  const correctChoices = new Map(game.quiz.questions.map((question) => [question.id, new Set(question.choices.filter((choice) => choice.is_correct).map((choice) => choice.id))]))
  const playerTeam = new Map(game.players.map((player) => [player.id, player.teamId ?? null]))
  const totals = new Map(game.teams.map((team) => [team.id, { score: 0, correct: 0 }]))
  for (const answer of game.answers) {
    if (!visibleIds.has(answer.questionId)) continue
    const teamId = playerTeam.get(answer.participantId)
    const total = teamId ? totals.get(teamId) : undefined
    if (!total) continue
    total.score += answer.score
    if (correctChoices.get(answer.questionId)?.has(answer.choiceId)) total.correct += 1
  }
  const summaries = teamSummaries(game)
  const rows = summaries.map((team) => {
    const total = totals.get(team.id)!
    const members = Math.max(1, team.memberCount)
    return { ...team, rank: 0, totalScore: total.score, averageScore: team.memberCount ? Math.round(total.score / members) : 0, averageCorrect: team.memberCount ? Math.round(total.correct / members * 10) / 10 : 0 }
  }).sort((a, b) => b.averageScore - a.averageScore || b.averageCorrect - a.averageCorrect || a.name.localeCompare(b.name))
  rows.forEach((row, index) => {
    const previous = rows[index - 1]
    row.rank = previous && previous.averageScore === row.averageScore && previous.averageCorrect === row.averageCorrect ? previous.rank : index + 1
  })
  return rows
}
