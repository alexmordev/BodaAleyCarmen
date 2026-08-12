// Foto de una mesa. Solo rol 'novios'.
//   POST /api/admin/tables/photo?token=<novios>
//   body: multipart/form-data con `id` (mesa) y `photo` (archivo)
//
// La foto se sube desde el movil mientras se acomodan las mesas, asi que entra
// como archivo y no como URL. Se guarda tal cual en public/images/mesas/<id>.<ext>
// y en la BD solo queda la ruta publica.
//
// Sin `sharp`: es devDependency y puede no existir en produccion. La validacion
// es de tipo (jpeg/png/webp, comprobando los bytes y no solo el content-type que
// declara el navegador) y de peso (<= 4 MB).
import { NextResponse } from 'next/server'
import { mkdir, writeFile, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { requireNovios } from '@/lib/admin'
import { findTable, updateTable } from '@/lib/repo'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BYTES = 4 * 1024 * 1024
const EXTS = ['jpg', 'png', 'webp']
const DIR = join(process.cwd(), 'public', 'images', 'mesas')

// Devuelve la extension segun la firma real del archivo, o null si no es una
// imagen de las que aceptamos.
function sniff(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (buf.length > 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp'
  return null
}

export async function POST(req) {
  const { searchParams } = new URL(req.url)
  const g = await requireNovios(searchParams.get('token'))
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status })

  let form
  try {
    form = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Se esperaba un formulario con la imagen' }, { status: 400 })
  }

  const id = String(form.get('id') || '')
  const file = form.get('photo')
  if (!id) return NextResponse.json({ error: 'Falta el id de la mesa' }, { status: 400 })
  if (!file || typeof file.arrayBuffer !== 'function') {
    return NextResponse.json({ error: 'Falta el archivo' }, { status: 400 })
  }
  // El peso se mira antes de leer el archivo entero en memoria.
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'La imagen pesa más de 4 MB' }, { status: 413 })
  }

  const table = await findTable(id).catch(() => null)
  if (!table) return NextResponse.json({ error: 'La mesa no existe' }, { status: 404 })

  const buf = Buffer.from(await file.arrayBuffer())
  const ext = sniff(buf)
  if (!ext) return NextResponse.json({ error: 'Solo se aceptan imágenes JPG, PNG o WEBP' }, { status: 415 })

  const photoPath = `/images/mesas/${id}.${ext}`
  try {
    await mkdir(DIR, { recursive: true })
    // Si la mesa ya tenía foto en otro formato, se borra: el nombre del archivo
    // es el id de la mesa, así que solo cambia la extensión y quedaría huérfano.
    for (const e of EXTS) {
      if (e !== ext) await unlink(join(DIR, `${id}.${e}`)).catch(() => {})
    }
    await writeFile(join(DIR, `${id}.${ext}`), buf)
    await updateTable(id, { photoPath })
    return NextResponse.json({ ok: true, photoPath })
  } catch (err) {
    console.error('[api/admin/tables/photo] error:', err.message)
    return NextResponse.json({ error: 'No se pudo guardar la imagen' }, { status: 500 })
  }
}
