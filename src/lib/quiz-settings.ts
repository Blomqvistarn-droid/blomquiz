import 'server-only'
import { randomUUID } from 'node:crypto'
import { readFile, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { LeaderboardVisibility } from '@/types/game'

export type QuizSettings = { autoplayAudio: boolean; audioDelaySeconds: number
  choiceRevealSeconds: number
  answerTimeSeconds: number
  leaderboardVisibility: LeaderboardVisibility
  showDistribution: boolean
  saveSession: boolean
}

export const DEFAULT_QUIZ_SETTINGS: QuizSettings = { autoplayAudio: false, audioDelaySeconds: 0,
  choiceRevealSeconds: 5,
  answerTimeSeconds: 20,
  leaderboardVisibility: 'all',
  showDistribution: true,
  saveSession: false,
}

const settingsPath = path.join(process.cwd(), '.quiz-settings.json')

export function parseQuizSettings(value: unknown): QuizSettings {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Ogiltiga quizinställningar')
  }
  const { choiceRevealSeconds, answerTimeSeconds, leaderboardVisibility = 'all', showDistribution = true, saveSession = false, autoplayAudio = false, audioDelaySeconds = 0 } = value as Record<string, unknown>
  if (!Number.isInteger(choiceRevealSeconds) || (choiceRevealSeconds as number) < 0 || (choiceRevealSeconds as number) > 20) {
    throw new Error('Fördröjningen för svarsalternativ måste vara ett heltal från 0 till 20 sekunder')
  }
  if (!Number.isInteger(answerTimeSeconds) || (answerTimeSeconds as number) < 10 || (answerTimeSeconds as number) > 100) {
    throw new Error('Svarstiden måste vara ett heltal från 10 till 100 sekunder')
  }
  if (!['hide', 'top1', 'top3', 'top10', 'all'].includes(leaderboardVisibility as string)) {
    throw new Error('Välj ett giltigt alternativ för resultattavlan')
  }
  if (typeof showDistribution !== 'boolean') {
    throw new Error('Välj om fördelningen av rätta svar ska visas')
  }
  if (typeof saveSession !== 'boolean') {
    throw new Error('Välj om sessionen ska sparas')
  }
  if (!Number.isInteger(audioDelaySeconds) || (audioDelaySeconds as number) < 0 || (audioDelaySeconds as number) > 60) {
    throw new Error('Fördröjningen för ljud måste vara ett heltal från 0 till 60 sekunder')
  }
  return {
    choiceRevealSeconds: choiceRevealSeconds as number,
    answerTimeSeconds: answerTimeSeconds as number,
    leaderboardVisibility: leaderboardVisibility as LeaderboardVisibility,
    showDistribution,
    autoplayAudio: autoplayAudio === true,
    audioDelaySeconds: audioDelaySeconds as number,
    saveSession,
  }
}

export async function getQuizSettings(): Promise<QuizSettings> {
  try {
    return parseQuizSettings(JSON.parse(await readFile(settingsPath, 'utf8')))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return DEFAULT_QUIZ_SETTINGS
    throw error
  }
}

export async function saveQuizSettings(value: unknown): Promise<QuizSettings> {
  const settings = parseQuizSettings(value)
  const temporaryPath = `${settingsPath}.${randomUUID()}.tmp`
  try {
    await writeFile(temporaryPath, `${JSON.stringify(settings, null, 2)}\n`, { mode: 0o600 })
    await rename(temporaryPath, settingsPath)
  } catch (error) {
    await rm(temporaryPath, { force: true }).catch(() => {})
    throw error
  }
  return settings
}
