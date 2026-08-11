# CLAUDE.md — A&C Wedding

Sitio web de la boda de Alejandro & Carmen (07.11.2026). **Next.js 15 (App Router)**
sobre React 18. El diseño es una réplica fiel del prototipo de Claude Design
`A&C Wedding.html`.

## Comandos

```bash
npm install      # instalar dependencias
npm run dev      # desarrollo en http://localhost:3000
npm run build    # build de producción -> .next/
npm run start    # servir el build (app Node, next start)
```

## Arquitectura

- `app/layout.jsx` — layout raíz de Next (`<html lang="es">`, fuentes de Google en
  `<head>`, `metadata`/`viewport`). Sustituye al antiguo `index.html`.
- `app/page.jsx` — ruta `/`; renderiza `WeddingApp`.
- `app/WeddingApp.jsx` — `'use client'`. Todas las secciones del sitio (un solo
  archivo, componentes verbatim del diseño mobile-first "Alejandro & Carmen").
  Es cliente porque usa `window`, `scroll`, `IntersectionObserver` y `canvas`.
- `app/globals.css` — estilos (copia fiel del diseño `.device` mobile-first; no
  reescribir, solo extender). Importado en `app/layout.jsx`.
- `public/images/` — imágenes servidas por Next desde la raíz, referenciadas por
  ruta absoluta (`/images/...`): `nosotros-sillon.jpg` (hero), `nosotros-cena.jpg`
  (cena primera cita), `propuesta.jpg` y `anillo-flores.jpg` (pedida),
  `hacienda.webp` (lugar). Sustituir por las fotos reales usando el mismo nombre
  de archivo para que el sitio las recoja automáticamente.

## Reglas del proyecto

1. **El diseño debe permanecer idéntico al original.** Al tocar `styles.css` o el
   markup de `App.jsx`, no alterar tipografías, colores (`--primary`, paleta), ni
   layout salvo que se pida explícitamente.
2. **Assets de imagen van en `public/images/`** y se referencian por ruta absoluta
   (`/images/x.ext`). Next sirve `public/` desde la raíz del dominio.
3. **App Node (`next start`)**: la app corre con runtime de Node (SSR + futuras
   API routes para el RSVP). Para export estático, añadir `output: 'export'` en
   `next.config.mjs`.
4. El **gato que cruza la pantalla al hacer scroll** (componente `CatWalker`, fijo
   abajo) es un SVG inline estilo "El Cadáver de la Novia" (sin imagen externa),
   tal cual viene del diseño. Su posición horizontal se actualiza con el scroll.
5. **Pipeline de imágenes** (`scripts/process-assets.mjs`, usa `sharp`): quedó del
   diseño anterior (generaba `hero.jpg`, `gallery/g1..g7`, `gato.png`) y **ya no
   coincide con los nombres de asset actuales** (`nosotros-sillon.jpg`, etc.). No
   ejecutar hasta actualizarlo; por ahora las imágenes se colocan a mano en
   `public/images/` con el nombre exacto que referencia `app/WeddingApp.jsx`.

## Ramas

- **`main`** — código fuente de producción. Cada push dispara el CI (build check).
- **`develop`** — desarrollo. Se trabaja aquí y se fusiona a `main` para publicar.
- **`production`** — rama del flujo estático anterior. **Obsoleta tras migrar a la
  app Node de Next.js** (ya no se publica). Reutilizar solo si se vuelve a export
  estático (`output: 'export'`).

## Despliegue (Hostinger) — app Node

Hostinger está configurado para **ejecutar la app Next.js con Node** (no sirve
estáticos). El despliegue lo hace Hostinger desde su **integración Git**: clona el
repo, ejecuta `npm install` + `npm run build` y arranca la app con
`npm run start` (`next start`).

> **Migraciones automáticas en el arranque.** `package.json` tiene un `prestart`
> (`node scripts/migrate.mjs`) que npm ejecuta **antes** de `next start`. Así, cada
> vez que Hostinger arranca/reinicia la app, aplica las migraciones SQL pendientes
> contra la MySQL de producción (idempotente: si no hay pendientes, no hace nada).
> El CI solo corre `build`, así que no necesita BD. **Tras un cambio de esquema,
> basta con redeploy/restart en Hostinger para que el esquema de prod se actualice.**

- **CI (`.github/workflows/deploy.yml`):** solo valida que `next build` compila en
  cada push (`main` y `develop`). **No publica** ninguna rama; el deploy lo
  gestiona Hostinger.
- **Rama que sirve Hostinger:** `main` (código fuente). Ya **no** se usa la rama
  `production` (era del flujo estático anterior).

### Configuración en Hostinger (una sola vez)
1. hPanel → **Node.js / Git** → conectar el repositorio, rama `main`.
2. **Build command:** `npm run build` · **Start command:** `npm run start`.
3. Node 24. La app escucha el puerto que Hostinger inyecte (`$PORT`).

## Regla principal: la spec sella el worktree

Las sesiones de Claude Code se abren siempre en esta carpeta raíz
(`websiteBoda`), nunca dentro de un worktree anidado.

Este repo es **uno solo**, con worktrees paralelos:

- **`main`** — la raíz `websiteBoda/` (repo principal, `.git` como carpeta).
- **worktrees anidados** — carpetas de primer nivel con `.git` como archivo.
  Están en `.gitignore`, así que no se commitean dentro del padre.

Worktrees registrados ahora mismo:

| Carpeta | Tipo | Rama |
|---|---|---|
| `websiteBoda/` (raíz) | principal | `main` |
| `firstTree/` | enlazado | `firstTree` |

Para auditarlos: `.claude\skills\worktree\nuevo-worktree.ps1 -Auditar`.

**Antes de tocar código, lee la spec de la tarea (`specs/...`).** La spec declara
explícitamente en qué worktree se trabaja, con un campo en su encabezado:

```
**Worktree:** main
```
o
```
**Worktree:** firstTree
```

Ese campo es la fuente de verdad de dónde se trabaja — no lo primero que se toque
por accidente. Si una spec no lo tiene, complétalo (preguntando al usuario si no
es obvio) antes de empezar a editar código.

Carpetas compartidas entre worktrees (no requieren declarar worktree):
`specs/`, `specsBoda/`, `.claude/`.

Reglas de convivencia:

1. **Trabaja solo en tu propio worktree.** Nunca editar, mover ni borrar archivos
   del otro árbol, aunque sean accesibles por ruta relativa.
2. **Lectura sí, escritura no.** Leer el otro árbol para comparar está permitido;
   escribir en él o ejecutar ahí comandos que cambien estado (`git checkout`,
   `npm install`, builds) no.
3. **Si una petición exige tocar el otro árbol**, no hacerlo: avisar al usuario y
   pedir que abra una sesión de Claude en ese worktree.

## Regla técnica complementaria: worktree-guard

El hook `.claude/hooks/worktree-guard.ps1` refuerza la regla de arriba a nivel de
herramienta, independientemente de si se sigue el proceso:

- La primera vez que la sesión toca un worktree queda **fijada** a él para el
  resto de la sesión; tocar el otro después se bloquea.
- Bloquea que un solo comando toque la raíz y un worktree anidado a la vez.
- No bloquea nada dentro de las carpetas compartidas.

Es una red de seguridad, no un sustituto de la spec.

**Limitación conocida:** el hook detecta rutas por texto en los comandos de
PowerShell y rutas absolutas en Edit/Write. Un `cd firstTree` seguido de comandos
con rutas relativas no se detecta. No depender de esto como única protección.

## Cómo se escriben las specs: `/spec`

Las specs no se escriben a mano: las escribe la skill `/spec`
(`.claude/skills/spec/`), que pregunta el tipo, exige el `Worktree`, aplica una
plantilla cerrada y registra la spec en el plan general de su versión.

- Tipos: `feat`, `fix`, `refactor`, `constitution/MVP`.
- Rutas: `specs/Version<N>/<tipo>-<slug>.md`, transversales en `specs/Cross/`,
  y `specs/{mission,tech-stack,roadmap}.md` para la constitution.
- Estados en el encabezado: `en iteración` → `lista para codear` →
  `codeada / en depuración` → `documentación`.
- Iteración: el usuario deja notas inline en la spec y `/spec revisar` las
  aplica, resume los cambios y los marca con `[vN]`; `/spec aprobar` limpia los
  marcadores y crea la rama (desde `develop` salvo que la spec diga otra cosa).
- Ramas y commits se automatizan; **los PRs los abre y mergea el usuario**.
- `/spec drop` descarta lo codeado hasta el sha de arranque de la rama, con
  confirmación escrita.

El hook `.claude/hooks/spec-guard.ps1` **advierte** (no bloquea) si se crea un
`.md` nuevo en `specs/` sin haber pasado por la skill.

## Worktrees nuevos: `/worktree`

La skill `/worktree` (`.claude/skills/worktree/`) crea worktrees anidados y los
inscribe (CLAUDE.md, `.gitignore`, `.env`, `npm install`). Usa el script
`nuevo-worktree.ps1`, que vive en `.claude/` a propósito: crear un worktree
implica nombrar raíz y destino en el mismo comando, y eso `worktree-guard` lo
bloquea. La excepción está acotada a esa operación estructural; editar código
entre worktrees sigue prohibido.

`nuevo-worktree.ps1 -Auditar` lista los worktrees, su rama, si están sucios y qué
les falta para estar inscritos.

## Convenciones

- Mensajes de commit en español, imperativo, con prefijo tipo `feat:`, `fix:`,
  `ci:`, `build:`.
- Mantener `main` y `develop` sincronizadas tras cambios de configuración.
- No commitear `dist/` ni `node_modules/` (ya están en `.gitignore`).
