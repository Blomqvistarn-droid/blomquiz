import { hasAdminSession } from '@/lib/admin-auth'
import { getQuizSettings, saveQuizSettings } from '@/lib/quiz-settings'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  if (!await hasAdminSession()) return Response.json({ error: 'Admin-inloggning krävs' }, { status: 401 })
  try {
    return Response.json(await getQuizSettings(), { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({ error: 'Kunde inte läsa quizinställningarna' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  if (!await hasAdminSession()) return Response.json({ error: 'Admin-inloggning krävs' }, { status: 401 })
  const body = await request.json().catch(() => null)
  try {
    return Response.json(await saveQuizSettings(body), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    if (error instanceof Error &&     /^(Ogiltiga quizinställningar|Fördröjningen för|Svarstiden|Välj ett giltigt|Välj om)/.test(error.message)) {
      return Response.json({ error: error.message }, { status: 400 })
    }
        return Response.json({ error: 'Kunde inte spara quizinställningarna' }, { status: 500 })
  }
}
