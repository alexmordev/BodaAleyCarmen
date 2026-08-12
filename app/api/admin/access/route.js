// GET /api/admin/access?token=<token-novios>&page=<n>&q=<texto>
// Panel de novios: resumen de accesos (quien entro, hora, cuantas veces),
// ingresos recientes y conteo de confirmaciones. Solo rol 'novios'.
// `page` y `q` solo afectan a los ingresos recientes (que se paginan de 10 en
// 10 en el servidor); `summary` y `stats` siguen llegando completos.
import { NextResponse } from 'next/server'
import { requireNovios } from '@/lib/admin'
import { accessSummary, recentAccess, rsvpStats } from '@/lib/repo'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const token = searchParams.get('token')

  const guard = await requireNovios(token).catch((err) => {
    console.error('[api/admin/access] guard error:', err.message)
    return { ok: false, status: 500, error: 'Error del servidor' }
  })
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status })

  const page = Number(searchParams.get('page')) || 1
  const q = searchParams.get('q') || ''

  try {
    const [summary, log, stats] = await Promise.all([
      accessSummary(), recentAccess({ page, q }), rsvpStats(),
    ])
    const { rows, ...recentMeta } = log
    return NextResponse.json({ summary, recent: rows, recentMeta, stats })
  } catch (err) {
    console.error('[api/admin/access] DB error:', err.message)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}
