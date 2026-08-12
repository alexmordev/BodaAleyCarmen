// Gestion de invitados por los novios.
//   GET    /api/admin/guests?token=<novios>                     -> lista con enlaces y estado
//   POST   /api/admin/guests?token=<novios>                     -> alta de grupo + genera token
//   PATCH  /api/admin/guests?token=<novios>                     -> edita dieta / tipo de una persona
//          body: { memberId, diet?, type? }
//   DELETE /api/admin/guests?token=<novios>&memberId=<persona>  -> borra a una persona
//          (si era el ultimo miembro del grupo, borra tambien el grupo -> groupDeleted:true)
//
// Body del POST:
//   { family, role?, allowPlusOne?, seatsAdults?, seatsChildren?, message?,
//     members: [{ name?, editable?, type?, role?, principal?, allowPlusOne? }] }
//
// `role` del grupo = rol de la invitacion (gobierna la exencion de RSVP);
// `members[].role` = rol de cada persona (un grupo puede mezclar padrinos e
// invitados). El tipo de invitacion (individual / familia) NO se manda: lo
// deriva el servidor del numero de personas (ver groupKindFor en lib/repo.js).
import { NextResponse } from 'next/server'
import { requireNovios } from '@/lib/admin'
import { guestsWithMembers, createGuest, deleteGuestMember, updateGuestMember } from '@/lib/repo'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function siteBase() {
  return (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')
}

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const guard = await requireNovios(searchParams.get('token'))
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status })

  try {
    const base = siteBase()
    const guests = await guestsWithMembers()
    const withLinks = guests.map((g) => ({
      ...g,
      link: base ? `${base}/?i=${g.token}` : `/?i=${g.token}`,
    }))
    return NextResponse.json({ guests: withLinks })
  } catch (err) {
    console.error('[api/admin/guests] DB error:', err.message)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  }
}

export async function POST(req) {
  const { searchParams } = new URL(req.url)
  const guard = await requireNovios(searchParams.get('token'))
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status })

  let body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'JSON invalido' }, { status: 400 })
  }
  if (!body || !body.family) return NextResponse.json({ error: 'Falta la etiqueta del grupo (family)' }, { status: 400 })

  // El invitado principal es quien recibe el enlace y el +1: no puede ser una
  // infancia. El panel ya lo impide en el formulario, pero no confiamos solo en
  // el cliente (la API es alcanzable con el token de novios).
  const members = Array.isArray(body.members) ? body.members : []
  const principal = members.find((m) => m && m.principal) || members[0]
  if (principal && principal.type === 'menor') {
    return NextResponse.json({ error: 'El invitado principal debe ser adulto' }, { status: 400 })
  }

  try {
    const { id, token } = await createGuest(body)
    const base = siteBase()
    return NextResponse.json({
      ok: true, id, token,
      link: base ? `${base}/?i=${token}` : `/?i=${token}`,
    }, { status: 201 })
  } catch (err) {
    console.error('[api/admin/guests] create error:', err.message)
    return NextResponse.json({ error: 'No se pudo crear el invitado' }, { status: 500 })
  }
}

export async function PATCH(req) {
  const { searchParams } = new URL(req.url)
  const guard = await requireNovios(searchParams.get('token'))
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status })

  let body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'JSON invalido' }, { status: 400 })
  }
  const memberId = body?.memberId
  if (!memberId) return NextResponse.json({ error: 'Falta memberId' }, { status: 400 })

  // Solo se reenvian los campos que vengan en el body: asi el sidebar puede
  // guardar la dieta sin tocar el tipo (y al reves).
  const patch = {}
  if ('diet' in body) patch.diet = body.diet
  if ('type' in body) {
    if (body.type !== 'adulto' && body.type !== 'menor') {
      return NextResponse.json({ error: 'type debe ser adulto o menor' }, { status: 400 })
    }
    patch.type = body.type
  }
  if (!Object.keys(patch).length) return NextResponse.json({ error: 'Nada que actualizar' }, { status: 400 })

  try {
    const { updated } = await updateGuestMember(memberId, patch)
    if (!updated) return NextResponse.json({ error: 'Invitado no encontrado' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[api/admin/guests] PATCH error:', err.message)
    return NextResponse.json({ error: 'No se pudo actualizar al invitado' }, { status: 500 })
  }
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url)
  const guard = await requireNovios(searchParams.get('token'))
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status })

  const memberId = searchParams.get('memberId')
  if (!memberId) return NextResponse.json({ error: 'Falta memberId' }, { status: 400 })

  try {
    const { deleted, groupDeleted } = await deleteGuestMember(memberId)
    if (!deleted) return NextResponse.json({ error: 'Invitado no encontrado' }, { status: 404 })
    return NextResponse.json({ ok: true, groupDeleted })
  } catch (err) {
    console.error('[api/admin/guests] DELETE error:', err.message)
    return NextResponse.json({ error: 'No se pudo borrar al invitado' }, { status: 500 })
  }
}
