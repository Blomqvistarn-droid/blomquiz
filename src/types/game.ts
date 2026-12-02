export type Choice = { id: string; body: string; is_correct: boolean }
export type Question = { id: string; order: number; body: string; image?: string; audio?: string; choices: Choice[] }
export type QuizSet = { id: string; name: string; description: string; questions: Question[] }
export type QuizSummary = Pick<QuizSet, 'id' | 'name' | 'description'> & { questionCount: number }
export type Participant = { id: string; nickname: string; teamId?: string | null }
export type Team = { id: string; name: string; color: string }
export type TeamAssignment = 'self' | 'host' | 'auto'
export type TeamSummary = Team & { memberCount: number; connectedCount: number }
export type TeamStanding = TeamSummary & { rank: number; totalScore: number; averageScore: number; averageCorrect: number }
export type TeamInfo = { assignment: TeamAssignment; teams: TeamSummary[]; standings: TeamStanding[] }
export type Answer = { participantId: string; questionId: string; choiceId: string; score: number }
export type GameResult = Participant & { totalScore: number; correctCount: number }
export type LeaderboardEntry = GameResult & { rank: number }
export type PlayerResult = { totalScore: number; correctCount: number }
export type LeaderboardVisibility = 'hide' | 'top1' | 'top3' | 'top10' | 'all'
export type GamePhase = 'lobby' | 'quiz' | 'result' | 'cancelled' | 'expired'
export type PlayerQuestion = Omit<Question, 'choices'> & { choices: Omit<Choice, 'is_correct'>[] | Choice[] }
export type PlayerGameView = {
  revision: number
  serverNow: number
  phase: GamePhase
  quizName: string
  questionCount: number
  questionIndex: number
  questionStartedAt: number | null
  choiceRevealMs: number
  answerTimeMs: number
  isAnswerRevealed: boolean
  question: PlayerQuestion | null
  selectedChoiceId: string | null
  result: PlayerResult | null
  teamMode: boolean
  teamInfo: TeamInfo | null
  myTeamId: string | null
  leaderboard: LeaderboardEntry[]
  playerCount: number
}
export type HostGameView = {
  revision: number
  serverNow: number
  joinUrl: string | null
  phase: GamePhase
  quizName: string
  questionCount: number
  question: Question | null
  questionIndex: number
  questionStartedAt: number | null
  choiceRevealMs: number
  answerTimeMs: number
  isAnswerRevealed: boolean
  participants: Participant[]
  answers: Answer[]
  results: GameResult[]
  leaderboardVisibility: LeaderboardVisibility
  showDistribution: boolean
  autoplayAudio: boolean
  audioDelaySeconds: number
  correctDistribution: number[]
  teamMode: boolean
  teamInfo: TeamInfo | null
  leaderboard: LeaderboardEntry[]
  connectedIds: string[]
}
