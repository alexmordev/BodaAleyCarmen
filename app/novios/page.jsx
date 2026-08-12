'use client'
// Panel de novios. Acceso con ?token=<token-de-un-grupo-rol-novios>.
// Réplica del diseño "Panel de Novios.html" (Claude Design) cableada a los
// endpoints reales: /api/admin/access, /api/admin/guests, /api/admin/tables.
// Secciones: stats, resumen por familia (buscar/filtrar), mesas (seating),
// ingresos recientes y alta de invitados con generación de enlace.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import CoinSpinner, { CoinLoader } from '../components/CoinSpinner'
import { enlaceWhatsApp } from '../data/share'
import './novios.css'

// --- Roles / RSVP ----------------------------------------------------------
// Mismo criterio que el backend (lib/repo.js): novios/proveedor no confirman.
const NON_RSVP_ROLES = new Set(['novios', 'proveedor'])
const requiresRsvp = (role) => !NON_RSVP_ROLES.has(role)
// El slug `padrinos` sigue siendo el del rol en la BD y en la API; aquí solo se
// traduce a lo que se lee en pantalla.
const ROLE_LABEL = { novios: 'Novios', invitado: 'Invitado', familia: 'Familia', padrinos: 'Asistente de Honor', proveedor: 'Proveedor' }
// Orden en el que se ofrecen los roles en el alta (del más común al más raro).
const ROLE_OPTIONS = ['invitado', 'familia', 'padrinos', 'novios', 'proveedor']
const RSVP_LABEL = { yes: 'Asiste', no: 'No asiste', pend: 'Sin responder', na: 'Sin RSVP' }

function useToken() {
  const [token, setToken] = useState(null)
  useEffect(() => { setToken(new URLSearchParams(window.location.search).get('token')) }, [])
  return token
}

function fmt(dt) {
  if (!dt) return null
  const d = new Date(String(dt).replace(' ', 'T'))
  if (isNaN(d)) return String(dt)
  return d.toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

// --- Iconos (SVG inline) ---------------------------------------------------
const svg = (children, extra = {}) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...extra}>{children}</svg>
)
const IcoRefresh = (p) => svg(<><path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" /></>, p)
const IcoSearch = (p) => svg(<><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>, p)
const IcoCopy = (p) => svg(<><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>, p)
const IcoCheck = (p) => svg(<path d="M20 6 9 17l-5-5" />, p)
const IcoX = (p) => svg(<path d="M18 6 6 18M6 6l12 12" />, p)
const IcoPlus = (p) => svg(<path d="M12 5v14M5 12h14" />, p)
const IcoUsers = (p) => svg(<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>, p)
const IcoLink = (p) => svg(<><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>, p)
const IcoChevron = (p) => svg(<path d="m6 9 6 6 6-6" />, p)
const IcoImage = (p) => svg(<><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>, p)
const IcoTrash = (p) => svg(<><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6" /><path d="M14 11v6" /></>, p)
// Glifo de WhatsApp: es macizo, asi que invierte el relleno/trazo del resto.
const IcoWa = (p) => svg(
  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 1.67c2.2 0 4.27.86 5.83 2.42a8.2 8.2 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.24 8.24a8.24 8.24 0 0 1-4.2-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24Zm-3.2 4.03c-.16 0-.42.06-.64.3-.22.24-.85.83-.85 2.02s.87 2.34.99 2.5c.12.17 1.7 2.6 4.13 3.65.58.25 1.03.4 1.38.51.58.19 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.47-.28-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.53.06-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.44-1.35-1.68-.14-.25-.02-.38.1-.5.11-.11.25-.28.37-.42.12-.14.16-.25.24-.41.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42h-.47Z" />,
  { fill: 'currentColor', stroke: 'none', ...p }
)

const RSVP_COLOR = { yes: 'var(--ok)', no: 'var(--bad)', pend: 'var(--warn)', na: 'var(--muted)' }
// Filas por página, tanto en el resumen por invitado como en el log de ingresos
// (allí lo aplica el servidor).
const PER_PAGE = 10

export default function NoviosPanel() {
  const token = useToken()
  const [data, setData] = useState(null)     // { summary, recent, stats }
  const [guests, setGuests] = useState(null)  // [{ ...guest, members }]
  const [tables, setTables] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)   // página del resumen por invitado
  const [toast, setToast] = useState(null)
  const toastT = useRef(null)
  const [confirmP, setConfirmP] = useState(null)  // persona pendiente de borrar (abre modal)
  const [deleting, setDeleting] = useState(false)
  // Persona abierta en el sidebar. Se guarda la clave, no la fila: así el panel
  // lateral se repinta con los datos frescos tras cada guardado, y se cierra
  // solo si esa persona deja de existir (borrado).
  const [openKey, setOpenKey] = useState(null)
  // Escritura en curso (crear/borrar mesa, sentar invitado…). Guarda el texto a
  // mostrar junto al spinner en la barra superior; null = nada en vuelo.
  const [working, setWorking] = useState(null)
  // --- Ingresos recientes (paginados en el servidor) -----------------------
  // `logInput` es lo que se teclea; `logQ` es el término ya aplicado (llega con
  // retardo para no pedir al servidor una consulta por pulsación).
  const [logInput, setLogInput] = useState('')
  const [logQ, setLogQ] = useState('')
  const [logPage, setLogPage] = useState(1)
  const [logBusy, setLogBusy] = useState(false)
  // El estado del log también vive en un ref: `load()` (que refresca el panel
  // entero) necesita leer página y búsqueda sin volver a crearse cada vez que
  // cambian, que dispararía una recarga completa por cada clic en «Siguiente».
  const logRef = useRef({ page: 1, q: '' })
  useEffect(() => { logRef.current = { page: logPage, q: logQ } }, [logPage, logQ])
  // Última combinación página+búsqueda ya servida. Evita repetir la petición
  // cuando el efecto se reejecuta sin que haya cambiado nada real (p. ej. al
  // llegar el token y recrearse los callbacks).
  const logKey = useRef(null)

  const showToast = useCallback((msg) => {
    setToast(msg)
    clearTimeout(toastT.current)
    toastT.current = setTimeout(() => setToast(null), 2200)
  }, [])

  const q = (path) => fetch(`${path}${path.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`)

  // URL del log con la página y la búsqueda vigentes.
  const accessPath = (page, term) => `/api/admin/access?page=${page}&q=${encodeURIComponent(term)}`

  const load = useCallback(async (soft = false) => {
    if (!token) return
    soft ? setRefreshing(true) : setLoading(true)
    setError(null)
    try {
      const { page, q: term } = logRef.current
      const [aRes, gRes, tRes] = await Promise.all([
        q(accessPath(page, term)), q('/api/admin/guests'), q('/api/admin/tables'),
      ])
      if (!aRes.ok) {
        const j = await aRes.json().catch(() => ({}))
        throw new Error(j.error || `Error ${aRes.status}`)
      }
      setData(await aRes.json())
      setGuests(gRes.ok ? (await gRes.json()).guests : [])
      setTables(tRes.ok ? (await tRes.json()).tables : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false); setRefreshing(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  useEffect(() => { load() }, [load])

  // Recarga SOLO el log. Cambiar de página o buscar no debe volver a pedir
  // invitados ni mesas: son la parte pesada de la carga y no cambian aquí.
  const loadLog = useCallback(async (page, term) => {
    if (!token) return
    setLogBusy(true)
    try {
      const res = await q(accessPath(page, term))
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Error')
      const j = await res.json()
      setData((d) => ({ ...d, recent: j.recent, recentMeta: j.recentMeta }))
      // El servidor recorta la página al último tramo existente; si la ajustó,
      // el control de paginación tiene que reflejarlo (y no volver a pedirla).
      if (j.recentMeta?.page && j.recentMeta.page !== page) {
        logKey.current = `${j.recentMeta.page}|${term}`
        setLogPage(j.recentMeta.page)
      }
    } catch (err) {
      showToast(err.message)
    } finally {
      setLogBusy(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, showToast])

  // El buscador del log espera a que se deje de teclear y vuelve a la página 1.
  useEffect(() => {
    const t = setTimeout(() => { setLogQ(logInput.trim()); setLogPage(1) }, 300)
    return () => clearTimeout(t)
  }, [logInput])

  // Página o búsqueda nuevas -> se repide el log. La primera combinación no se
  // pide: ya viene en la carga inicial de `load()`.
  useEffect(() => {
    const key = `${logPage}|${logQ}`
    if (logKey.current === null) { logKey.current = key; return }
    if (logKey.current === key) return
    logKey.current = key
    loadLog(logPage, logQ)
  }, [logPage, logQ, loadLog])

  // --- Modelo derivado -----------------------------------------------------
  const summaryById = useMemo(() => {
    const m = new Map()
    for (const s of data?.summary || []) m.set(s.id, s)
    return m
  }, [data])

  // RSVP por persona, espejo del formulario: attending 1=asiste, 0=no, null=sin
  // responder. Los roles exentos (novios/proveedor) no confirman -> 'na'.
  const personRsvp = (role, attending) => {
    if (!requiresRsvp(role)) return 'na'
    return attending === 1 ? 'yes' : attending === 0 ? 'no' : 'pend'
  }

  const families = useMemo(() => {
    if (!guests) return []
    return guests.map((g) => {
      const s = summaryById.get(g.id) || {}
      const named = (g.members || []).filter((m) => m.name && m.name.trim())
      return {
        id: g.id, group: g.family, role: g.role, link: g.link,
        // Tipo de invitación: 'familia' (plural) o 'individual' (singular). Lo
        // deriva el backend del número de personas; aquí solo se muestra.
        kind: g.group_kind === 'familia' ? 'familia' : 'individual',
        people: named.map((m) => ({
          id: m.id, name: m.name, kind: m.type === 'menor' ? 'child' : 'adult',
          // Rol de la PERSONA (un grupo puede mezclar padrinos e invitados).
          // Sin rol propio hereda el de la invitación.
          role: m.role || g.role,
          table_id: m.table_id || null, attending: m.attending, diet: m.diet,
        })),
        // El +1 vive en el principal; solo cuenta cuando fue activado (attending=1).
        plusOnes: named
          .filter((m) => m.plus_one_name && m.plus_one_attending === 1)
          .map((m) => ({ name: m.plus_one_name, diet: m.plus_one_diet })),
        visits: s.visitas || 0,
        first: fmt(s.primer_ingreso), last: fmt(s.ultimo_ingreso),
      }
    })
  }, [guests, summaryById])

  // allPeople: miembros reales (para las mesas: tienen id y pueden sentarse).
  const allPeople = useMemo(
    () => families.flatMap((f) => f.people.map((p) => ({ ...p, fam: f }))),
    [families],
  )

  // peopleRows: una fila por invitado (incluye los +1) para el resumen.
  const peopleRows = useMemo(() => families.flatMap((f) => {
    // El rol que se muestra es el de la persona; el RSVP sigue dependiendo del
    // rol de la invitación (es el grupo entero el que queda exento, o no).
    const rows = f.people.map((p) => ({
      key: p.id, name: p.name, group: f.group, role: p.role, kind: p.kind,
      groupKind: f.kind, tableId: p.table_id,
      rsvp: personRsvp(f.role, p.attending), diet: p.diet, last: f.last, link: f.link, isPlus: false,
      // ¿es el único miembro real del grupo? Si se borra, el grupo entero
      // desaparece (backend: deleteGuestMember borra el grupo huérfano).
      lastInGroup: f.people.length === 1,
    }))
    const plusRows = f.plusOnes.map((po, i) => ({
      key: `${f.id}-plus-${i}`, name: po.name, group: f.group, role: f.role, kind: 'adult',
      groupKind: f.kind, tableId: null,
      rsvp: requiresRsvp(f.role) ? 'yes' : 'na', diet: po.diet, last: f.last, link: f.link, isPlus: true,
    }))
    return [...rows, ...plusRows]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [families])

  // El log llega ya recortado del servidor: 10 filas más el total y el número
  // de páginas que corresponden a la búsqueda vigente.
  const logRows = data?.recent || []
  const logMeta = data?.recentMeta || { page: 1, pages: 1, total: 0 }

  const stats = data?.stats
  const people = stats?.people || {}
  const groups = stats?.groups || {}
  const stAsisten = Number(people.asisten || 0) + Number(people.acompanantes || 0)
  const grpN = Number(groups.grupos_confirmados || 0)
  const grpT = Number(groups.grupos || 0)

  // --- Filtro / búsqueda / paginación (por invitado) -----------------------
  const shown = useMemo(() => peopleRows.filter((p) => {
    if (filter !== 'all' && p.rsvp !== filter) return false
    if (query) {
      const hay = (p.name + ' ' + p.group).toLowerCase()
      if (!hay.includes(query)) return false
    }
    return true
  }), [peopleRows, filter, query])

  // Aquí la paginación es de cliente, al revés que la del log: el resumen ya
  // llega entero en la misma carga y son cientos de filas, no un registro que
  // crezca sin techo. Se pagina sobre lo YA filtrado.
  const guestPages = Math.max(1, Math.ceil(shown.length / PER_PAGE))
  const guestPage = Math.min(page, guestPages)
  const pageRows = shown.slice((guestPage - 1) * PER_PAGE, guestPage * PER_PAGE)
  // Buscar o cambiar de filtro devuelve al principio: quedarse en la página 4
  // de un resultado que ahora tiene dos es desconcertante.
  useEffect(() => { setPage(1) }, [filter, query])

  const selected = useMemo(() => peopleRows.find((p) => p.key === openKey) || null, [peopleRows, openKey])
  const tableName = (id) => tables.find((t) => t.id === id)?.name || null

  // --- Acciones ------------------------------------------------------------
  const copy = async (text, label = 'Enlace copiado al portapapeles') => {
    try { await navigator.clipboard.writeText(text) } catch { /* noop */ }
    showToast(label)
  }

  // Abre WhatsApp con el mensaje ya escrito; el usuario elige el contacto y
  // pulsa enviar. No enviamos nada por nuestra cuenta.
  // El enlace es del grupo entero: en una invitación familiar el mensaje saluda
  // a la familia (y habla en plural), no a la persona de la fila que se pulsó.
  const shareWa = (p) => {
    const esFamilia = p.groupKind === 'familia'
    const nombre = esFamilia ? p.group : p.name
    window.open(enlaceWhatsApp({ nombre, link: p.link, esFamilia }), '_blank', 'noopener,noreferrer')
  }

  // Guarda un cambio puntual de una persona desde el sidebar (dieta o tipo).
  const savePerson = async (memberId, patch, label) => {
    setWorking('Guardando…')
    try {
      const res = await fetch(`/api/admin/guests?token=${encodeURIComponent(token)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId, ...patch }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Error')
      showToast(label)
      await load(true)
    } catch (err) { showToast(err.message) } finally { setWorking(null) }
  }

  const seat = async (memberId, tableId) => {
    setWorking(tableId ? 'Sentando…' : 'Liberando lugar…')
    try {
      const res = await fetch(`/api/admin/tables?token=${encodeURIComponent(token)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId, tableId }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Error')
      showToast(tableId ? 'Invitado sentado' : 'Quitado de la mesa')
      await load(true)
    } catch (err) { showToast(err.message) } finally { setWorking(null) }
  }

  // Renombra la mesa o guarda su historia (mismo endpoint, campos distintos).
  const patchTable = async (id, patch, label) => {
    setWorking('Guardando mesa…')
    try {
      const res = await fetch(`/api/admin/tables?token=${encodeURIComponent(token)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...patch }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Error')
      showToast(label); await load(true)
    } catch (err) { showToast(err.message) } finally { setWorking(null) }
  }

  // Sube la foto de la mesa. El archivo viaja como multipart; la validación de
  // tipo y peso la hace el servidor (aquí no se recorta ni se comprime).
  const uploadTablePhoto = async (id, file) => {
    setWorking('Subiendo foto…')
    try {
      const fd = new FormData()
      fd.append('id', id)
      fd.append('photo', file)
      const res = await fetch(`/api/admin/tables/photo?token=${encodeURIComponent(token)}`, { method: 'POST', body: fd })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Error')
      showToast('Foto guardada'); await load(true)
    } catch (err) { showToast(err.message) } finally { setWorking(null) }
  }

  const addTable = async () => {
    setWorking('Creando mesa…')
    try {
      const res = await fetch(`/api/admin/tables?token=${encodeURIComponent(token)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
      })
      if (!res.ok) throw new Error('Error')
      showToast('Mesa añadida'); await load(true)
    } catch (err) { showToast(err.message) } finally { setWorking(null) }
  }

  const removeTable = async (id) => {
    setWorking('Eliminando mesa…')
    try {
      const res = await fetch(`/api/admin/tables?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Error')
      showToast('Mesa eliminada'); await load(true)
    } catch (err) { showToast(err.message) } finally { setWorking(null) }
  }

  // Abre el modal de confirmación para esa persona.
  const askDelete = (p) => setConfirmP(p)

  // Ejecuta el borrado (llamado desde el modal), con estado de carga y aviso final.
  const confirmDelete = async () => {
    if (!confirmP) return
    setDeleting(true)
    try {
      const res = await fetch(
        `/api/admin/guests?memberId=${encodeURIComponent(confirmP.key)}&token=${encodeURIComponent(token)}`,
        { method: 'DELETE' },
      )
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Error')
      const name = confirmP.name
      const group = confirmP.group
      const groupDeleted = data.groupDeleted
      setConfirmP(null)
      await load(true)
      showToast(groupDeleted ? `Grupo «${group}» eliminado` : `${name} eliminado`)
    } catch (err) {
      showToast(err.message)
    } finally {
      setDeleting(false)
    }
  }

  // --- Gates ---------------------------------------------------------------
  if (token === null) return <Shell><CoinLoader>Abriendo el panel…</CoinLoader></Shell>
  if (!token) return <Shell><div className="empty"><span className="serif">Acceso restringido</span>Falta el token en la URL (<code>?token=…</code>).</div></Shell>
  // Primera carga: hasta que llegan los datos no se pinta un panel en ceros.
  if (loading) return <Shell><CoinLoader>Trayendo a tus invitados…</CoinLoader></Shell>

  return (
    <Shell
      refreshing={refreshing}
      working={working}
      onRefresh={() => load(true)}
      lastSync="Actualizado ahora"
    >
      <header className="head">
        <div className="eyebrow">Accesos &amp; confirmaciones</div>
        <h1>Quién ya <em>confirmó</em></h1>
        <p className="sub">Sigue las visitas a la invitación, las confirmaciones de asistencia y agrega nuevos invitados con su enlace personal.</p>
      </header>

      {error && <div className="empty"><span className="serif">No se pudo cargar</span>{error}</div>}

      {/* STATS */}
      <div className="stats">
        <div className="stat s-ok">
          <div className="lbl">Personas asisten</div>
          <div className="num">{stAsisten}</div>
          <div className="cap">adultos + menores</div>
        </div>
        <div className="stat s-bad">
          <div className="lbl">No asisten</div>
          <div className="num">{Number(people.no_asisten || 0)}</div>
          <div className="cap">declinaron</div>
        </div>
        <div className="stat s-warn">
          <div className="lbl">Sin responder</div>
          <div className="num">{Number(people.sin_responder || 0)}</div>
          <div className="cap">esperando RSVP</div>
        </div>
        <div className="stat">
          <div className="lbl">Grupos confirmados</div>
          <div className="num">{grpN}<small>/{grpT}</small></div>
          <div className="prog"><i style={{ width: (grpT ? (grpN / grpT * 100) : 0) + '%' }} /></div>
        </div>
      </div>

      {/* Menú rápido: salto a las cuatro secciones. Los cuadros de resumen no
          entran porque están siempre a la vista, encima de todo. */}
      <QuickNav />

      {/* NEW GUEST — primero: dar de alta es lo que más se hace al preparar la boda */}
      <NewGuest token={token} onCreated={() => load(true)} showToast={showToast} />

      {/* GUESTS (por invitado) */}
      <section className="card" id="resumen">
        <div className="sec-head">
          <div>
            <h2>Resumen por invitado</h2>
            <div className="desc">Estado de confirmación de cada persona (dentro de un grupo unos asisten y otros no). Pulsa a alguien para ver y editar su ficha.</div>
          </div>
          <div className="side"><span className="chip">{peopleRows.length} invitados</span></div>
        </div>
        <div className="toolbar">
          <div className="search">
            <IcoSearch />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value.trim().toLowerCase())} placeholder="Buscar invitado o grupo…" />
          </div>
          <div className="filters">
            {[['all', 'Todos'], ['yes', 'Asisten'], ['pend', 'Sin resp.'], ['no', 'No asisten']].map(([f, lbl]) => (
              <button key={f} className="fbtn" aria-pressed={filter === f} onClick={() => setFilter(f)}>{lbl}</button>
            ))}
          </div>
        </div>

        {/* mobile cards */}
        <div className="flist">
          {pageRows.length === 0
            ? <div className="empty"><span className="serif">Sin resultados</span>Prueba con otro filtro o búsqueda.</div>
            : pageRows.map((p) => <PersonCard key={p.key} p={p} onCopy={copy} onShare={shareWa} onDelete={askDelete} onOpen={setOpenKey} />)}
        </div>

        {/* desktop table */}
        <div className="fam-table-wrap">
          <div className="twrap">
            <table className="data">
              <thead><tr>
                <th>Invitado</th><th>Grupo</th><th>Rol</th><th>RSVP</th><th></th>
              </tr></thead>
              <tbody>
                {pageRows.length === 0
                  ? <tr><td colSpan={5} className="empty" style={{ textAlign: 'center' }}>Sin resultados</td></tr>
                  : pageRows.map((p) => (
                    // Tipo y dieta ya no son columnas: se leen y se editan en el
                    // sidebar, que abre la fila entera.
                    <tr key={p.key} className="rowlink" onClick={() => setOpenKey(p.key)}>
                      <td className="name">{p.name}{p.isPlus && <span className="kbadge adult" style={{ marginLeft: 8 }}>+1</span>}</td>
                      <td>{p.group}</td>
                      <td><RoleBadge role={p.role} /></td>
                      <td><RsvpBadge r={p.rsvp} /></td>
                      <td>
                        <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                          <button className="mini" onClick={() => copy(p.link)}><IcoCopy />Enlace</button>
                          {!p.isPlus && <button className="mini" onClick={() => shareWa(p)}><IcoWa />WhatsApp</button>}
                          {!p.isPlus && <button className="mini danger" onClick={() => askDelete(p)}><IcoTrash />Borrar</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
        <Pager page={guestPage} pages={guestPages} onPage={setPage} />
      </section>

      {/* MESAS */}
      <section className="card" id="mesas">
        <div className="sec-head">
          <div>
            <h2>Mesas</h2>
            <div className="desc">Sienta a cada invitado en su mesa. El color indica quién ya confirmó.</div>
          </div>
          <div className="side">
            <button className="btn btn-ghost" onClick={addTable} disabled={working === 'Creando mesa…'}>
              {working === 'Creando mesa…' ? <CoinSpinner size={16} decorative /> : <IcoPlus />}
              {working === 'Creando mesa…' ? 'Creando…' : 'Añadir mesa'}
            </button>
          </div>
        </div>
        <Pool people={allPeople.filter((p) => !p.table_id)} />
        <div className="mesas">
          {tables.map((t) => (
            <Mesa key={t.id} table={t} seated={allPeople.filter((p) => p.table_id === t.id)}
              pool={allPeople.filter((p) => !p.table_id)} onSeat={seat} onUnseat={(mid) => seat(mid, null)} onDelete={removeTable}
              busy={!!working} onPatch={patchTable} onPhoto={uploadTablePhoto} />
          ))}
          {tables.length === 0 && <div className="mesa-empty" style={{ gridColumn: '1/-1' }}>Aún no hay mesas. Añade la primera.</div>}
        </div>
      </section>

      {/* RECENT ACCESS — al final: es diagnóstico, no trabajo del día a día */}
      <section className="card" id="ingresos">
        <div className="sec-head">
          <div>
            <h2>Ingresos recientes</h2>
            <div className="desc">Últimos intentos de acceso a la invitación.</div>
          </div>
          <div className="side"><span className="chip">{logMeta.total} registro{logMeta.total === 1 ? '' : 's'}</span></div>
        </div>
        <div className="toolbar">
          <div className="search">
            <IcoSearch />
            <input type="search" value={logInput} onChange={(e) => setLogInput(e.target.value)} placeholder="Buscar grupo en el log…" />
          </div>
        </div>
        <div className="log">
          {logRows.length === 0
            ? <div className="empty"><span className="serif">Sin ingresos</span>{logQ ? 'Ningún grupo del log coincide con esa búsqueda.' : 'Nadie ha abierto la invitación todavía.'}</div>
            : logRows.map((l) => (
              <div className="log-row" key={l.id}>
                <div className={`log-ico ${l.success ? 'ok' : 'fail'}`}>{l.success ? <IcoCheck /> : <IcoX />}</div>
                <div className="log-main">
                  <div className={`g ${l.success ? '' : 'tok'}`}>{l.family || 'token inválido'}</div>
                  <div className="sub"><span>{fmt(l.created_at)}</span><span>IP {l.ip || '—'}</span></div>
                </div>
                <div className={`log-res ${l.success ? 'ok' : 'fail'}`}>{l.success ? 'ok' : 'fallido'}</div>
              </div>
            ))}
        </div>
        <div className="log-table-wrap">
          <div className="twrap">
            <table className="data">
              <thead><tr><th>Fecha</th><th>Grupo</th><th>Resultado</th><th>IP</th></tr></thead>
              <tbody>
                {logRows.map((l) => (
                  <tr key={l.id}>
                    <td className="dim mono" style={{ fontSize: 12 }}>{fmt(l.created_at)}</td>
                    <td className={l.success ? 'name' : 'tok'}>{l.family || 'token inválido'}</td>
                    <td><span className={`res ${l.success ? 'ok' : 'fail'}`}><span className="d" />{l.success ? 'ok' : 'fallido'}</span></td>
                    <td className="dim mono">{l.ip || '—'}</td>
                  </tr>
                ))}
                {logRows.length === 0 && (
                  <tr><td colSpan={4} className="empty" style={{ textAlign: 'center' }}>
                    {logQ ? 'Ningún grupo del log coincide con esa búsqueda.' : 'Sin ingresos aún.'}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <Pager page={logMeta.page} pages={logMeta.pages} busy={logBusy} onPage={setLogPage} />
      </section>

      <div className="foot">Hecho con <em>cariño</em> · 07 · noviembre · 2026</div>

      {selected && (
        <GuestSidebar
          key={selected.key}
          p={selected}
          tableName={tableName(selected.tableId)}
          paused={!!confirmP}
          busy={working === 'Guardando…'}
          onClose={() => setOpenKey(null)}
          onCopy={copy}
          onShare={shareWa}
          onDelete={askDelete}
          onSave={savePerson}
        />
      )}

      {confirmP && (
        <ConfirmDialog
          person={confirmP}
          busy={deleting}
          onCancel={() => { if (!deleting) setConfirmP(null) }}
          onConfirm={confirmDelete}
        />
      )}

      {toast && <div className="toast show"><IcoCheck /><span>{toast}</span></div>}
    </Shell>
  )
}

// --- Shell (topbar + app frame) --------------------------------------------
// `working` es el texto de una escritura en vuelo (crear/borrar mesa, sentar…);
// mientras dure, el punto verde de "Actualizado ahora" cede su sitio a la
// carita, para que cualquier alta o baja tenga indicador aunque el botón que la
// disparó no lo lleve.
function Shell({ children, onRefresh, refreshing, working, lastSync }) {
  return (
    <div className="np-root">
      <div className="topbar">
        <div className="topbar-in">
          <div className="brand">
            <div className="mark">A<em>&amp;</em>C</div>
            <div className="t">
              <div className="k">Panel de novios</div>
              <div className="n">Alejandro &amp; Carmen</div>
            </div>
          </div>
          <div className="topbar-actions">
            {working
              ? <div className="sync busy"><CoinSpinner size={20} decorative /><span>{working}</span></div>
              : lastSync ? <div className="sync"><span className="dot" /><span>{lastSync}</span></div> : null}
            {onRefresh && (
              <button className="btn btn-primary" onClick={onRefresh} disabled={refreshing}>
                {refreshing ? <CoinSpinner size={18} decorative /> : <IcoRefresh />}
                <span>{refreshing ? 'Actualizando…' : 'Actualizar'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="app">{children}</div>
    </div>
  )
}

// Menú rápido de secciones. Es navegación por anclas, no un router: cada
// sección lleva su `id` y esto solo hace scroll hasta ella. El orden es el del
// panel, que es el del uso real: alta -> consulta -> mesas -> log.
const NAV = [['alta', 'Nuevo invitado'], ['resumen', 'Invitados'], ['mesas', 'Mesas'], ['ingresos', 'Ingresos']]

function QuickNav() {
  const go = (id) => {
    // El desfase para que la topbar fija no tape el título lo pone
    // `scroll-margin-top` en el CSS de la sección.
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <nav className="quicknav" aria-label="Secciones del panel">
      {NAV.map(([id, label]) => (
        <button key={id} type="button" className="qbtn" onClick={() => go(id)}>{label}</button>
      ))}
    </nav>
  )
}

// Paginación «Anterior / Siguiente · página N de M». La usan el log de ingresos
// (que pagina en el servidor) y el resumen por invitado (que pagina en cliente):
// solo recibe números y un callback, no sabe de dónde salen las filas.
function Pager({ page, pages, onPage, busy }) {
  if (pages <= 1) return null
  return (
    <div className="pager">
      <button className="mini" disabled={busy || page <= 1} onClick={() => onPage(page - 1)}>Anterior</button>
      <span className="pinfo">página {page} de {pages}</span>
      <button className="mini" disabled={busy || page >= pages} onClick={() => onPage(page + 1)}>Siguiente</button>
    </div>
  )
}

function RoleBadge({ role }) {
  return <span className={`role ${role === 'novios' ? 'novios' : ''}`}>{ROLE_LABEL[role] || role}</span>
}
function RsvpBadge({ r }) {
  return <span className={`rsvp ${r}`}><span className="d" />{RSVP_LABEL[r]}</span>
}

function PersonCard({ p, onCopy, onShare, onDelete, onOpen }) {
  return (
    // La tarjeta entera abre el sidebar; los botones de abajo cortan la
    // propagación para seguir haciendo lo suyo.
    <div className="fam rowlink" onClick={() => onOpen(p.key)}>
      <div className="fam-top">
        <div className="fam-name">
          {p.name}
          <span className={`kbadge ${p.kind}`}>{p.kind === 'child' ? 'Infancia' : 'Adulto'}</span>
          {p.isPlus && <span className="kbadge adult">+1</span>}
        </div>
        <RsvpBadge r={p.rsvp} />
      </div>
      <div className="fam-meta">
        <div className="m">
          <div className="ml">Grupo</div>
          <div className="mv">
            {p.group}
            <span className="kbadge kind" style={{ marginLeft: 6 }}>{p.groupKind === 'familia' ? 'Familia' : 'Individual'}</span>
          </div>
        </div>
        <div className="m"><div className="ml">Rol</div><div className="mv"><RoleBadge role={p.role} /></div></div>
        {p.diet ? <div className="m"><div className="ml">Dieta</div><div className="mv">{p.diet}</div></div> : null}
      </div>
      <div className="fam-actions" onClick={(e) => e.stopPropagation()}>
        <button className="mini" onClick={() => onCopy(p.link)}><IcoCopy />Copiar enlace</button>
        {/* El +1 comparte el enlace de su grupo: un boton propio mandaria la
            misma invitacion dos veces. */}
        {!p.isPlus && <button className="mini" onClick={() => onShare(p)}><IcoWa />WhatsApp</button>}
        {!p.isPlus && <button className="mini danger" onClick={() => onDelete(p)}><IcoTrash />Borrar</button>}
      </div>
    </div>
  )
}

// --- Sidebar del invitado --------------------------------------------------
// Recoge lo que ya no cabe en la tabla (tipo, dieta, mesa) y deja corregir a
// mano los dos campos que cambian después del alta: la dieta y si esa persona
// es adulto o infancia. Nombre, rol y grupo no se editan aquí a propósito.
// Cierra con Escape o pulsando fuera; `paused` lo silencia mientras hay un
// modal encima (el de borrado), para que Escape cierre solo el de arriba.
function GuestSidebar({ p, tableName, paused, busy, onClose, onCopy, onShare, onDelete, onSave }) {
  const [diet, setDiet] = useState(p.diet || '')

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !paused) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, paused])

  // El +1 no es un miembro de la tabla: no tiene id propio que actualizar, así
  // que su ficha se lee pero no se edita (igual que no se puede borrar).
  const editable = !p.isPlus
  const dietDirty = diet.trim() !== (p.diet || '')

  return (
    <div className="np-side" role="dialog" aria-modal="true" aria-label={`Ficha de ${p.name}`} onClick={onClose}>
      <aside className="np-side-card" onClick={(e) => e.stopPropagation()}>
        <div className="np-side-head">
          <div>
            <div className="np-side-name">
              {p.name}
              {p.isPlus && <span className="kbadge adult">+1</span>}
            </div>
            <div className="np-side-sub">{p.group}</div>
          </div>
          <button className="np-side-x" onClick={onClose} aria-label="Cerrar ficha"><IcoX /></button>
        </div>

        <div className="np-side-body">
          <div className="sfield">
            <div className="sl">Grupo</div>
            <div className="sv">
              {p.group}
              <span className="kbadge kind" style={{ marginLeft: 6 }}>{p.groupKind === 'familia' ? 'Familia' : 'Individual'}</span>
            </div>
          </div>
          <div className="sfield">
            <div className="sl">Rol</div>
            <div className="sv"><RoleBadge role={p.role} /></div>
          </div>
          <div className="sfield">
            <div className="sl">RSVP</div>
            <div className="sv"><RsvpBadge r={p.rsvp} /></div>
          </div>
          <div className="sfield">
            <div className="sl">Mesa</div>
            <div className={`sv ${tableName ? '' : 'dim'}`}>{tableName || 'Sin asignar'}</div>
          </div>

          <div className="sfield">
            <div className="sl">Tipo</div>
            <div className="sv">
              {editable ? (
                <div className="seg" role="group">
                  <button
                    type="button" className="segbtn" aria-pressed={p.kind === 'adult'} disabled={busy}
                    onClick={() => p.kind !== 'adult' && onSave(p.key, { type: 'adulto' }, `${p.name} pasa a adulto`)}
                  >Adulto</button>
                  <button
                    type="button" className="segbtn child" aria-pressed={p.kind === 'child'} disabled={busy}
                    onClick={() => p.kind !== 'child' && onSave(p.key, { type: 'menor' }, `${p.name} pasa a infancia`)}
                  >Infancia</button>
                </div>
              ) : <span className={`kbadge ${p.kind}`}>{p.kind === 'child' ? 'Infancia' : 'Adulto'}</span>}
            </div>
          </div>

          <div className="sfield">
            <div className="sl">Dieta</div>
            <div className="sv">
              {editable ? (
                <div className="sdiet">
                  <input
                    className="ctrl" value={diet} disabled={busy}
                    onChange={(e) => setDiet(e.target.value)}
                    placeholder="Ej. vegetariana, sin gluten…"
                  />
                  <button
                    className="mini" disabled={busy || !dietDirty}
                    onClick={() => onSave(p.key, { diet: diet.trim() }, 'Dieta guardada')}
                  >{busy ? <CoinSpinner size={13} decorative /> : <IcoCheck />}Guardar</button>
                </div>
              ) : <span className={p.diet ? '' : 'dim'}>{p.diet || '—'}</span>}
            </div>
          </div>
          {!editable && <div className="np-side-note">El acompañante (+1) se edita desde el formulario de confirmación del grupo.</div>}
        </div>

        <div className="np-side-actions">
          <button className="mini" onClick={() => onCopy(p.link)}><IcoCopy />Copiar enlace</button>
          {editable && <button className="mini" onClick={() => onShare(p)}><IcoWa />WhatsApp</button>}
          {editable && <button className="mini danger" onClick={() => onDelete(p)}><IcoTrash />Borrar</button>}
        </div>
      </aside>
    </div>
  )
}

// Modal de confirmación de borrado. Reemplaza al window.confirm nativo para
// mantener el diseño del panel. Cierra con Escape o clic fuera (salvo mientras
// borra) y muestra estado de carga en el botón de acción.
function ConfirmDialog({ person, busy, onCancel, onConfirm }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onCancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onCancel])

  // Si es el único invitado del grupo, al borrarlo también se elimina el grupo
  // y su enlace (el backend borra el grupo huérfano). Se avisa explícitamente.
  const lastInGroup = person.lastInGroup
  return (
    <div className="np-modal" role="dialog" aria-modal="true" onClick={busy ? undefined : onCancel}>
      <div className="np-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="np-modal-ico"><IcoTrash /></div>
        <h3 className="np-modal-title">¿Borrar a {person.name}?</h3>
        <p className="np-modal-text">
          {lastInGroup ? (
            <>Es el único invitado de <b>{person.group}</b>. Al borrarlo se eliminará también el <b>grupo y su enlace de invitación</b>. Esta acción no se puede deshacer.</>
          ) : (
            <>Se quitará de <b>{person.group}</b> y del formulario de confirmación. Esta acción no se puede deshacer.</>
          )}
        </p>
        <div className="np-modal-actions">
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>Cancelar</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? <><CoinSpinner size={18} decorative />Eliminando…</> : <><IcoTrash />{lastInGroup ? 'Sí, eliminar grupo' : 'Sí, eliminar'}</>}
          </button>
        </div>
      </div>
    </div>
  )
}

function Pool({ people }) {
  if (!people.length) return <div className="pool"><span className="pool-done"><span className="d" />Todos los invitados tienen mesa asignada</span></div>
  return (
    <div className="pool">
      <span className="pl">Por sentar</span>
      {people.map((p) => <span className="poolchip" key={p.id}><span className="d" />{p.name}</span>)}
    </div>
  )
}

function Mesa({ table, seated, pool, onSeat, onUnseat, onDelete, busy, onPatch, onPhoto }) {
  const used = seated.length
  const conf = seated.filter((p) => p.fam.rsvp === 'yes').length
  const pend = seated.filter((p) => p.fam.rsvp === 'pend').length
  const no = seated.filter((p) => p.fam.rsvp === 'no').length
  const badgeCls = used > table.seats ? 'over' : used === table.seats ? 'full' : ''

  // Nombre editable en sitio: se pulsa, se escribe y se guarda con Enter o al
  // salir del campo. Escape descarta.
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(table.name)
  // Foto e historia viven plegadas: la mesa se usa sobre todo para sentar gente,
  // y el material de apoyo solo estorba cuando no se está mirando.
  const [open, setOpen] = useState(false)
  const [story, setStory] = useState(table.story || '')
  // Una foto borrada del disco (redespliegue) deja la ruta en la BD apuntando a
  // nada: se detecta al fallar la carga y se avisa en vez de dejar el hueco roto.
  const [photoGone, setPhotoGone] = useState(false)
  const fileRef = useRef(null)

  // Tras guardar, los datos vuelven del servidor: se resincroniza lo editable.
  useEffect(() => { setName(table.name) }, [table.name])
  useEffect(() => { setStory(table.story || ''); setPhotoGone(false) }, [table.story, table.photo_path])

  const commitName = () => {
    setEditing(false)
    const next = name.trim()
    if (!next) { setName(table.name); return }
    if (next !== table.name) onPatch(table.id, { name: next }, 'Mesa renombrada')
  }

  const pickPhoto = (e) => {
    const file = e.target.files?.[0]
    // El input se limpia para que volver a elegir el mismo archivo dispare change.
    e.target.value = ''
    if (file) onPhoto(table.id, file)
  }

  return (
    <div className="mesa">
      <div className="mesa-head">
        {editing ? (
          <input
            className="ctrl mesa-name-edit" value={name} autoFocus maxLength={120}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); e.target.blur() }
              if (e.key === 'Escape') { setName(table.name); setEditing(false) }
            }}
          />
        ) : (
          <button type="button" className="mesa-name" title="Renombrar la mesa" onClick={() => setEditing(true)}>{table.name}</button>
        )}
        <span className={`seatbadge ${badgeCls}`}>{used}/{table.seats}</span>
      </div>
      <div className="mesa-conf">
        <span className="cf"><span className="d" style={{ background: 'var(--ok)' }} />{conf} conf.</span>
        <span className="cf"><span className="d" style={{ background: 'var(--warn)' }} />{pend} pend.</span>
        <span className="cf"><span className="d" style={{ background: 'var(--bad)' }} />{no} no</span>
      </div>
      <div className="mesa-chips">
        {seated.length === 0
          ? <div className="mesa-empty">Sin invitados asignados</div>
          : seated.map((p) => (
            <div className="gchip" key={p.id}>
              <span className="d" style={{ background: RSVP_COLOR[p.fam.rsvp] }} title={RSVP_LABEL[p.fam.rsvp]} />
              <span className="gn">{p.name}</span>
              <span className={`kbadge ${p.kind}`}>{p.kind === 'child' ? 'Infancia' : 'Adulto'}</span>
              <button className="x" onClick={() => onUnseat(p.id)} title="Quitar de la mesa"><IcoX /></button>
            </div>
          ))}
      </div>
      {pool.length > 0 && (
        <div className="mesa-assign">
          <select className="assign-sel" value="" onChange={(e) => e.target.value && onSeat(e.target.value, table.id)}>
            <option value="">+ Sentar invitado…</option>
            {pool.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.fam.group}</option>)}
          </select>
        </div>
      )}
      <button type="button" className="mesa-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <IcoChevron className={open ? 'up' : ''} />
        Foto e historia
        {(table.photo_path || table.story) && <span className="d" title="Esta mesa ya tiene foto o historia" />}
      </button>
      {open && (
        <div className="mesa-drop">
          {table.photo_path && !photoGone ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="mesa-photo" src={table.photo_path} alt={`Foto de ${table.name}`} onError={() => setPhotoGone(true)} />
          ) : (
            <div className="mesa-photo-empty">
              {table.photo_path ? 'La foto ya no está en el servidor (se perdió en un despliegue). Vuelve a subirla.' : 'Sin foto todavía.'}
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pickPhoto} />
          <button type="button" className="mini" disabled={busy} onClick={() => fileRef.current?.click()}>
            <IcoImage />{table.photo_path ? 'Cambiar foto' : 'Subir foto'}
          </button>
          <textarea
            className="ctrl mesa-story" value={story} rows={3} disabled={busy}
            onChange={(e) => setStory(e.target.value)}
            placeholder="Quién se sienta aquí y por qué. Ej. «Los primos de Guadalajara, los del karaoke.»"
          />
          <button
            type="button" className="mini" disabled={busy || story.trim() === (table.story || '')}
            onClick={() => onPatch(table.id, { story: story.trim() }, 'Historia guardada')}
          ><IcoCheck />Guardar historia</button>
        </div>
      )}
      <button className="mesa-del" onClick={() => onDelete(table.id)}>Eliminar mesa</button>
    </div>
  )
}

// --- Alta de invitado ------------------------------------------------------
// Límite del mensaje personalizado del grupo. Se muestra en la pantalla de
// "confirmado" del sitio (bloque .confirmed), debajo de "¡Ahí estaremos!", en
// tipografía serif itálica: pensado para 2-3 líneas, no para un párrafo largo.
const MSG_MAX = 240

let pidSeq = 0
function NewGuest({ token, onCreated, showToast }) {
  const [plus, setPlus] = useState(false)
  const [message, setMessage] = useState('')
  // Etiqueta del grupo (guests.family): lo que el sitio muestra en el sobre y en
  // el RSVP. No se teclea aparte: con una sola persona ES el nombre del
  // principal, y solo cuando hay familia se ofrece un campo propio, prellenado
  // con "Familia <apellido>" hasta que el usuario lo escriba a mano.
  const [label, setLabel] = useState('')
  const [labelEdited, setLabelEdited] = useState(false)
  // El primero de la lista es SIEMPRE el invitado principal (el que recibe el
  // enlace y el +1). Por eso no puede ser una infancia, y su rol es el rol de la
  // invitación (el que gobierna la exención de RSVP).
  // role: '' en los demás = hereda el del principal. Un grupo puede mezclar
  // roles (dos padrinos y el resto invitados) y así queda en la tabla del panel.
  const [people, setPeople] = useState(() => [{ pid: ++pidSeq, name: '', kind: 'adult', role: 'invitado' }])
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)

  const adults = people.filter((p) => p.kind === 'adult').length
  const children = people.length - adults
  // Tipo de invitación: una sola persona es individual AUNQUE tenga +1; dos o
  // más es familia. No se elige, se deriva (mismo criterio que groupKindFor en
  // lib/repo.js, que es quien lo persiste).
  const isFamily = people.length > 1
  // Rol de la invitación = el del principal. Ya no se pide por separado.
  const role = people[0].role || 'invitado'

  const principalName = people[0].name.trim()
  // Último token del nombre del principal. Es una heurística de conveniencia
  // (nadie garantiza que el apellido sea la última palabra): por eso el campo
  // queda editable.
  const surname = principalName.split(/\s+/).filter(Boolean).slice(-1)[0] || ''
  const suggestedLabel = surname ? `Familia ${surname}` : ''
  const labelValue = labelEdited ? label : suggestedLabel
  const family = isFamily ? labelValue.trim() : principalName

  const setPerson = (pid, patch) => setPeople((ps) => ps.map((p) => p.pid === pid ? { ...p, ...patch } : p))
  const addPerson = () => setPeople((ps) => [...ps, { pid: ++pidSeq, name: '', kind: 'adult', role: '' }])

  // Al quitar a alguien puede quedar una infancia en el primer puesto: se
  // reasciende a adulto y se avisa, para no generar nunca un grupo cuyo
  // principal sea menor. Si el promovido heredaba el rol (''), se le fija el
  // que era el rol de la invitación: el principal nunca queda sin rol propio.
  const removePerson = (pid) => setPeople((ps) => {
    if (ps.length <= 1) return ps
    const prevRole = ps[0].role || 'invitado'
    const next = ps.filter((p) => p.pid !== pid)
    if (next[0].kind === 'child') {
      showToast('El invitado principal debe ser adulto')
      next[0] = { ...next[0], kind: 'adult' }
    }
    if (!next[0].role) next[0] = { ...next[0], role: prevRole }
    return next
  })

  // Bloqueo explícito: marcar "Infancia" en el principal no cambia nada y
  // explica por qué (el botón además va deshabilitado).
  const setKind = (pid, kind, isPrincipal) => {
    if (isPrincipal && kind === 'child') {
      showToast('El invitado principal debe ser adulto')
      return
    }
    setPerson(pid, { kind })
  }

  const submit = async (e) => {
    e.preventDefault()
    // El nombre del principal es lo que garantiza una etiqueta no vacía cuando
    // la invitación es individual (la API rechaza el body sin `family`).
    if (!principalName) { showToast('El invitado principal necesita un nombre'); return }
    for (const p of people) if (!p.name.trim()) { showToast('Cada persona necesita un nombre'); return }
    if (isFamily && !family) { showToast('Escribe la etiqueta de la familia'); return }
    if (people[0].kind !== 'adult') { showToast('El invitado principal debe ser adulto'); return }
    setBusy(true); setResult(null)
    try {
      const members = people.map((p, i) => ({
        name: p.name.trim(),
        type: p.kind === 'child' ? 'menor' : 'adulto',
        role: p.role || role,
        principal: i === 0,
      }))
      const res = await fetch(`/api/admin/guests?token=${encodeURIComponent(token)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // `allowPlusOne` sigue viajando a nivel de grupo aunque el toggle se
          // vea en la fila del principal: el sitio y saveRsvp leen
          // guests.allow_plus_one (lib/repo.js).
          family, role, allowPlusOne: plus,
          seatsAdults: adults, seatsChildren: children, members,
          message: message.trim(),
        }),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error || 'Error')
      // `greet` es a quien saluda el mensaje de WhatsApp: la etiqueta de la
      // familia si la invitación es familiar, y el principal si es individual.
      // Se guarda aparte de `name`, que es el resumen del alta.
      setResult({
        name: `${family} · ${isFamily ? 'familia' : 'individual'} · ${people.length} lugar(es)${plus ? ' · +1' : ''}`,
        greet: isFamily ? family : (members[0]?.name || family),
        esFamilia: isFamily,
        link: j.link,
      })
      setPlus(false); setMessage(''); setLabel(''); setLabelEdited(false)
      setPeople([{ pid: ++pidSeq, name: '', kind: 'adult', role: 'invitado' }])
      showToast('Invitado creado')
      onCreated?.()
    } catch (err) { showToast(err.message) } finally { setBusy(false) }
  }

  return (
    <section className="card" id="alta">
      <div className="sec-head">
        <div>
          <h2>Nuevo invitado</h2>
          <div className="desc">Crea un grupo y genera su enlace personal de acceso.</div>
        </div>
      </div>
      <div className="form">
        <form onSubmit={submit} autoComplete="off">
          <div className="fgrid">
            {isFamily && (
              <div className="field">
                <label htmlFor="fLabel">Etiqueta de la familia</label>
                <input
                  className="ctrl" id="fLabel" value={labelValue}
                  onChange={(e) => { setLabel(e.target.value); setLabelEdited(true) }}
                  placeholder="Ej. Familia Curiel-Ramírez" required
                />
                <span className="hint">
                  Es el texto que aparece en el sobre y en la confirmación. Se propone con el
                  apellido del principal; cámbialo si hace falta.
                </span>
              </div>
            )}
            <div className="field">
              <div className="lbl-row">
                <label>Invitados <span className="hint">· el primero es el invitado principal · nombre y rol por persona</span></label>
                <span className="kbadge kind">{isFamily ? 'Invitación familiar' : 'Invitación individual'}</span>
              </div>
              <span className="hint">
                {isFamily
                  ? <>Con dos o más personas el sitio habla en <b>plural</b> («…no sería lo mismo sin ustedes»).</>
                  : <>Con una sola persona —aunque lleve +1— el sitio habla en <b>singular</b> («…sin ti»).</>}
              </span>
              <div className="people">
                {people.map((p, i) => {
                  const isPrincipal = i === 0
                  return (
                    <div className={`prow ${isPrincipal ? 'principal' : ''}`} key={p.pid}>
                      {isPrincipal && (
                        <div className="prow-tag">
                          <IcoUsers style={{ width: 13, height: 13 }} />
                          Invitado principal
                          <span className="why">recibe el enlace · debe ser adulto</span>
                          <label className="switch">
                            <input type="checkbox" checked={plus} onChange={(e) => setPlus(e.target.checked)} />
                            <span className="tog" />
                            <span className="txt">Permite +1</span>
                          </label>
                        </div>
                      )}
                      <input className="ctrl pname" placeholder={isPrincipal ? 'Nombre completo del principal' : 'Nombre completo'} value={p.name} onChange={(e) => setPerson(p.pid, { name: e.target.value })} required />
                      <select
                        className="ctrl prole"
                        aria-label={isPrincipal ? 'Rol de la invitación' : 'Rol de esta persona'}
                        value={p.role}
                        onChange={(e) => setPerson(p.pid, { role: e.target.value })}
                      >
                        {/* El principal fija el rol de la invitación: no tiene de quién
                            heredarlo, así que no lleva la opción vacía. */}
                        {!isPrincipal && <option value="">Rol · {ROLE_LABEL[role] || role}</option>}
                        {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                      </select>
                      <div className="seg" role="group">
                        <button type="button" className="segbtn" aria-pressed={p.kind === 'adult'} onClick={() => setKind(p.pid, 'adult', isPrincipal)}>Adulto</button>
                        <button
                          type="button"
                          className="segbtn child"
                          aria-pressed={p.kind === 'child'}
                          disabled={isPrincipal}
                          title={isPrincipal ? 'El invitado principal debe ser adulto' : undefined}
                          onClick={() => setKind(p.pid, 'child', isPrincipal)}
                        >Infancia</button>
                      </div>
                      <button type="button" className="prow-x" title="Quitar" disabled={people.length <= 1} onClick={() => removePerson(p.pid)}><IcoX /></button>
                    </div>
                  )
                })}
              </div>
              <button type="button" className="addperson" onClick={addPerson}><IcoPlus />Añadir persona</button>
              <span className="hint">
                El rol por defecto es el de la invitación; cámbialo persona a persona si hace falta
                (p. ej. dos asistentes de honor y el resto invitados). Si <b>alguien del grupo es
                Asistente de Honor</b>, toda la invitación abre con el sobre dorado.
              </span>
            </div>
            <div className="field">
              <div className="lbl-row">
                <label htmlFor="fMsg">Mensaje personalizado <span className="hint">· opcional</span></label>
                <span className="count">{message.length}/{MSG_MAX}</span>
              </div>
              <textarea
                className="ctrl" id="fMsg" value={message} maxLength={MSG_MAX}
                onChange={(e) => setMessage(e.target.value.slice(0, MSG_MAX))}
                placeholder="Ej. Tía Norma, no sabes la ilusión que nos hace que estés ahí ese día."
              />
              <span className="hint">
                Aparecerá en la invitación de este grupo justo después de confirmar,
                bajo el mensaje «¡Ahí estaremos!». Solo lo verán si <b>alguien del grupo dice que sí</b>;
                si todos declinan no se muestra. Máximo {MSG_MAX} caracteres (2-3 líneas).
              </span>
              {message.trim() && (
                <div className="msg-preview">
                  <div className="pk">Vista previa · tras confirmar asistencia</div>
                  <div className="pt">«{message.trim()}»</div>
                </div>
              )}
            </div>
            <div className="capacity">
              <IcoUsers />
              <span>
                <b>{isFamily ? 'Familia' : 'Individual'}</b> · <b>{people.length}</b> persona(s) ·{' '}
                <b>{adults}</b> adulto(s) · <b>{children}</b> infancia(s){plus ? ' · +1' : ''}
              </span>
            </div>
            <button type="submit" className="btn btn-primary submit" disabled={busy}>
              {busy ? <CoinSpinner size={20} decorative /> : <IcoLink />}
              {busy ? 'Creando enlace…' : 'Crear y generar enlace'}
            </button>
          </div>
        </form>
        {result && (
          <div className="result">
            <div className="rt"><IcoCheck /> Enlace generado</div>
            <div style={{ fontSize: 13, marginTop: 8 }}>{result.name}</div>
            <div className="link">
              <input readOnly value={result.link} />
              <button className="btn btn-ghost" onClick={() => { navigator.clipboard?.writeText(result.link); showToast('Enlace copiado') }}><IcoCopy />Copiar</button>
            </div>
            <div className="fam-actions">
              <button
                type="button"
                className="mini"
                onClick={() => window.open(enlaceWhatsApp({ nombre: result.greet, link: result.link, esFamilia: result.esFamilia }), '_blank', 'noopener,noreferrer')}
              ><IcoWa />Compartir por WhatsApp</button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
